// Conexiones: qué hay disponible, ida y vuelta de permisos, y qué cuenta usa cada cliente.
import { q, one, tx } from './base.js';
import { azar, uid, sha, cifrar, abrir } from './claves.js';
import { ruta, mal, str, base, ir, cookies, SES } from './web.js';
import { sesion, alcanza } from './cuentas.js';
import { tapar } from './registro.js';
export const REDES = {}; // { meta: { nombre, env:[...], ... } }
export const red = k => Object.hasOwn(REDES, k) ? REDES[k] : mal(404, 'red', 'Esa conexión no existe.');
const faltan = r => (r.env || []).filter(k => !(Array.isArray(k) ? k.some(x => process.env[x]) : process.env[k])).flat();
/* ---------- pedidos afuera: tiempo máximo, reintento solo de lecturas y errores sin claves ---------- */
export class Afuera extends Error { constructor(red, st, code, msg, d) { super(tapar(msg).slice(0, 400)); this.red = red; this.st = st; this.code = code; this.d = d; } }
const espera = ms => new Promise(r => setTimeout(r, ms));
export async function pedir(red, url, o = {}) {
  const lee = !o.method || o.method === 'GET' || o.lee; for (let i = 0; ; i++) {
    let r, t; try { r = await fetch(url, { ...o, redirect: 'error', signal: AbortSignal.timeout(o.ms || 45_000) }); t = await r.text(); } catch (e) { if (lee && i < 2) { await espera(400 * 2 ** i); continue; } throw new Afuera(red, 0, 'sin_respuesta', red + ' no contestó.'); }
    if (lee && (r.status === 429 || r.status >= 500) && i < 2) { await espera(Math.min(8000, (Number(r.headers.get('retry-after')) || 2 ** i) * 1000)); continue; }
    let d = null; if (t) try { d = JSON.parse(t); } catch { d = null; } return { ok: r.ok, st: r.status, d, h: r.headers };
  }
}
/* ---------- claves guardadas ---------- */
const own = c => c.space + '|' + c.kind;
export const llave = c => abrir(c.secret, own(c));
export async function guardar(space, kind, ext, name, sec, meta = {}, exp = null) { const s = cifrar(sec, space + '|' + kind); const r = await one(`insert into conns(id,space,kind,ext,name,secret,meta,exp) values($1,$2,$3,$4,$5,$6,$7,$8) on conflict(space,kind,ext) do update set name=excluded.name, secret=excluded.secret, meta=conns.meta||excluded.meta, exp=excluded.exp, st='ok', err='' returning *`, [uid(), space, kind, String(ext), str(name, 120) || kind, s, JSON.stringify(meta), exp]); return r; }
export const renovar = (c, sec, exp) => q('update conns set secret=$2, exp=$3 where id=$1', [c.id, cifrar(sec, own(c)), exp]);
export const conn = async (space, id, kind) => await one('select * from conns where space=$1 and id=$2 and ($3::text is null or kind=$3)', [space, id, kind || null]) || mal(404, 'conexion', 'Esa conexión ya no existe.');
export const caida = (id, msg) => q(`update conns set st='vencida', err=$2 where id=$1`, [id, tapar(msg).slice(0, 300)]);
export const link = async (space, client, kind) => await one('select l.*, c.secret, c.space cspace, c.meta, c.st, c.exp cexp from links l join conns c on c.id=l.conn where l.space=$1 and l.client=$2 and l.kind=$3', [space, client, kind]);
export const acto = (s, client, what, data) => q('insert into acts(space,user_id,client,what,data) values($1,$2,$3,$4,$5)', [s.space, s.uid || null, client || '', what, JSON.stringify(data || {})]);
/* si ya nadie en el espacio usa esa cuenta, sus datos se borran */
export async function barrer(space, t = q) { for (const T of ['days', 'ads']) await t(`delete from ${T} x where x.space=$1 and not exists(select 1 from links l where l.space=x.space and l.kind=x.kind and l.acct=x.acct)`, [space]); }
/* ---------- ida y vuelta de permisos ---------- */
export async function estado(s, kind, data = {}) { const t = azar(); await q('delete from states where exp<now()'); await q(`insert into states(h,kind,space,user_id,data,exp) values($1,$2,$3,$4,$5,now()+interval '15 minutes')`, [sha(t), kind, s.space, s.uid, JSON.stringify(data)]); return t; }
/* sirve una sola vez y solo para la misma persona, en el mismo espacio que lo pidió */
export async function volver(req, kind, t) { const s = await sesion(req); if (!s) mal(401, 'session_expired'); const r = await one('delete from states where h=$1 and kind=$2 and exp>now() returning *', [sha(String(t || '')), kind]); if (!r || r.user_id !== s.uid || r.space !== s.space || !alcanza(s.role, 'admin')) mal(403, 'estado', 'El permiso no coincide con tu sesión.'); return { s, data: r.data }; }
export const vuelta = kind => base() + '/api/volver/' + kind;
const app = (o) => base() + '/app/#conexiones' + (o ? '?' + new URLSearchParams(o) : '');
ruta('POST', '/conectar/:k', 'admin', async ({ s, b, p }) => { const r = red(p.k), f = faltan(r); if (f.length) mal(503, 'config', 'Falta configurar en el servidor: ' + f.join(', ')); if (!r.ir) mal(400, 'red'); return { url: await r.ir(s, b) }; });
ruta('GET', '/volver/:k', 'todos', async ({ req, res, p, qs }) => { const r = red(p.k); try { const n = await r.vuelta(req, qs); ir(res, app({ ok: p.k, n: n || '' })); } catch (e) { console.error('volver', p.k, e.code || '', tapar(e.message).slice(0, 200)); ir(res, app({ mal: p.k, msg: (e.st && e.st < 500 && e.message !== e.code ? tapar(e.message) : 'No se pudo completar la conexión. Probá de nuevo.').slice(0, 200) })); } }, { libre: true });
/* clave pegada a mano en la pantalla propia: va directo al servidor y se guarda cifrada */
ruta('POST', '/pegar/:k', 'admin', async ({ s, b, p }) => { const r = red(p.k); if (!r.pegar) mal(400, 'red'); const f = r.pegarEnv ? faltan({ env: r.pegarEnv }) : []; if (f.length) mal(503, 'config', 'Falta configurar en el servidor: ' + f.join(', ')); try { const c = await r.pegar(s, b); await acto(s, '', 'conectar', { red: p.k }); return { id: c.id, nombre: c.name, firma: c.firma }; } catch (e) { if (e instanceof Afuera) mal(400, 'rechazo', e.message); throw e; } });
ruta('GET', '/conexiones', 'lector', async ({ s, qs }) => {
  const C = await q('select id, kind, name, st, err, exp, made, meta from conns where space=$1 order by made', [s.space]), L = await q('select client, kind, conn, acct, name, cfg, synced, err, cur from links where space=$1', [s.space]), cl = qs.get('cliente');
  return { rol: s.role, redes: Object.fromEntries(Object.entries(REDES).map(([k, r]) => [k, { falta: faltan(r), pegar: !!r.pegar && !(r.pegarEnv && faltan({ env: r.pegarEnv }).length), entrar: !!r.ir }])), conns: C.map(({ meta, ...c }) => ({ ...c, ...(REDES[c.kind] && REDES[c.kind].ver ? REDES[c.kind].ver(meta) : {}) })), links: L.filter(l => !cl || l.client === cl).map(({ cur, ...l }) => ({ ...l, listo: !!(cur && cur.listo), desde: cur && cur.desde })) };
});
ruta('GET', '/conexiones/:id/cuentas', 'admin', async ({ s, p }) => { const c = await conn(s.space, p.id), r = red(c.kind); if (!r.cuentas) return []; try { return await r.cuentas(c); } catch (e) { if (e instanceof Afuera) mal(502, 'afuera', e.message); throw e; } });
ruta('POST', '/conexiones/:id/borrar', 'admin', async ({ s, p }) => { const c = await conn(s.space, p.id), r = REDES[c.kind]; if (r && r.cortar) await r.cortar(c).catch(() => {}); await tx(async t => { await t('delete from conns where id=$1', [c.id]); await barrer(s.space, t); }); await acto(s, '', 'desconectar', { red: c.kind, nombre: c.name }); return { ok: 1 }; });
ruta('POST', '/enlazar', 'admin', async ({ s, b }) => {
  const c = await conn(s.space, str(b.conn)), client = str(b.client, 60), a = str(b.cuenta, 120), r = red(c.kind); if (!client || !a) mal(400, 'pedido'); let n = str(b.nombre, 120), cfg = {};
  if (r.cuentas) { const x = (await r.cuentas(c)).find(x => String(x.id) === a) || mal(403, 'cuenta', 'Esa cuenta no está dentro de los permisos que diste.'); n = x.nombre; cfg = { cur: x.moneda || '', tz: x.zona || '', ...(x.login ? { login: x.login } : {}) }; }
  const old = await one('select * from links where space=$1 and client=$2 and kind=$3', [s.space, client, c.kind]), same = old && old.conn === c.id && old.acct === a;
  await q(`insert into links(space,client,kind,conn,acct,name,cfg) values($1,$2,$3,$4,$5,$6,$7) on conflict(space,client,kind) do update set conn=excluded.conn, acct=excluded.acct, name=excluded.name, cfg=links.cfg||excluded.cfg, err=''${same ? '' : `, cur='{}', synced=null`}`, [s.space, client, c.kind, c.id, a, n, JSON.stringify(cfg)]); if (!same) await barrer(s.space); return { ok: 1, nombre: n };
});
ruta('POST', '/soltar', 'admin', async ({ s, b }) => { await q('delete from links where space=$1 and client=$2 and kind=$3', [s.space, str(b.client, 60), str(b.kind, 20)]); await barrer(s.space); return { ok: 1 }; });
/* ---------- sincronizar: por pasos, para no pasarse del tiempo de una función ---------- */
export async function sincronizar(space, client, kind, hasta) {
  const l = await one(`update links set busy=now()+interval '5 minutes' where space=$1 and client=$2 and kind=$3 and (busy is null or busy<now()) returning *`, [space, client, kind]); if (!l) return { ocupado: true };
  const c = await one('select * from conns where id=$1', [l.conn]); try { const r = await red(kind).sync(c, l, hasta); await q(`update links set busy=null, err='', cur=$4, synced=case when $5 then now() else synced end where space=$1 and client=$2 and kind=$3`, [space, client, kind, JSON.stringify(r.cur), r.listo]); if (c.st !== 'ok') await q(`update conns set st='ok', err='' where id=$1`, [c.id]); return { listo: r.listo, desde: r.cur.desde, hasta: r.cur.hasta }; }
  catch (e) { const m = tapar(e.message).slice(0, 300); await q('update links set busy=null, err=$4 where space=$1 and client=$2 and kind=$3', [space, client, kind, m]); if (e.code === 'vencida') await caida(c.id, m); throw e; }
}
ruta('POST', '/sincronizar', 'editor', async ({ s, b }) => { try { const r = await sincronizar(s.space, str(b.client, 60), str(b.kind, 20), Date.now() + (Number(process.env.PASO_MS) || 40_000)); return r; } catch (e) { if (e instanceof Afuera) mal(502, e.code === 'vencida' ? 'vencida' : 'afuera', e.message); throw e; } });

/* ---------- lo que se guardó, resumido por anuncio ---------- */
ruta('GET', '/resultados', 'lector', async ({ s, qs }) => {
  const client = str(qs.get('cliente'), 60), L = await q(`select kind, acct, name, cfg, synced, cur, err from links where space=$1 and client=$2 and kind in ('meta','tiktok','google')`, [s.space, client]), out = [];
  for (const l of L) {
    // los últimos 14 días van de a uno; lo anterior, por semana. Las semanas se cuentan desde una fecha fija para que no cambien
    const D = await q(`select ad, min(d)::text a, max(d)::text b, sum(s)::float s, sum(i)::float i, sum(c)::float c, sum(v)::float v, sum(rb)::float rb, sum(rm)::float rm, sum(rl)::float rl, sum(x)::float x, max(f)::float f from days where space=$1 and kind=$2 and acct=$3 group by ad, case when d>current_date-14 then d::text else 's'||((d-date '2000-01-03')/7)::text end order by ad, min(d)`, [s.space, l.kind, l.acct]), M = new Map(); for (const r of D) { if (!M.has(r.ad)) M.set(r.ad, []); M.get(r.ad).push(r); }
    const A = await q('select ad, name, camp, adset, adset_id, st, goal, crea from ads where space=$1 and kind=$2 and acct=$3', [s.space, l.kind, l.acct]), T = await q('select k, ad from launches where space=$1 and client=$2 and ad<>$3', [s.space, client, '']), code = new Map(T.map(t => [t.ad, t.k]));
    out.push({ kind: l.kind, cuenta: l.name, acct: l.acct, moneda: l.cfg.cur || '', synced: l.synced, listo: !!l.cur.listo, err: l.err, ads: A.filter(a => M.has(a.ad)).map(a => ({ id: a.ad, n: a.name, camp: a.camp, adset: a.adset, adsetId: a.adset_id, st: a.st, goal: a.goal, crea: a.crea, k: code.get(a.ad) || '', h: M.get(a.ad).map(({ ad, ...h }) => h) })) });
  } return out;
});
ruta('GET', '/actividad', 'lector', ({ s, qs }) => q(`select a.what que, a.data, a.at, u.name quien from acts a left join users u on u.id=a.user_id where a.space=$1 and ($2='' or a.client=$2) order by a.id desc limit 60`, [s.space, str(qs.get('cliente'), 60)]));
