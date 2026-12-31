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
export const acto = (s, client, what, data) => q('insert into acts(space,user_id,client,what,data) values($1,$2,$3,$4,$5)', [s.space, s.uid || null, client || '', what, JSON.stringify(data || {})]);
/* ---------- ida y vuelta de permisos ---------- */
export async function estado(s, kind, data = {}) { const t = azar(); await q('delete from states where exp<now()'); await q(`insert into states(h,kind,space,user_id,data,exp) values($1,$2,$3,$4,$5,now()+interval '15 minutes')`, [sha(t), kind, s.space, s.uid, JSON.stringify(data)]); return t; }
/* sirve una sola vez y solo para la misma persona, en el mismo espacio que lo pidió */
export async function volver(req, kind, t) { const s = await sesion(req); if (!s) mal(401, 'session_expired'); const r = await one('delete from states where h=$1 and kind=$2 and exp>now() returning *', [sha(String(t || '')), kind]); if (!r || r.user_id !== s.uid || r.space !== s.space || !alcanza(s.role, 'admin')) mal(403, 'estado', 'El permiso no coincide con tu sesión.'); return { s, data: r.data }; }
export const vuelta = kind => base() + '/api/volver/' + kind;
const app = (o) => base() + '/app/#conexiones' + (o ? '?' + new URLSearchParams(o) : '');
ruta('POST', '/conectar/:k', 'admin', async ({ s, b, p }) => { const r = red(p.k), f = faltan(r); if (f.length) mal(503, 'config', 'Falta configurar en el servidor: ' + f.join(', ')); if (!r.ir) mal(400, 'red'); return { url: await r.ir(s, b) }; });
ruta('GET', '/volver/:k', 'todos', async ({ req, res, p, qs }) => { const r = red(p.k); try { const n = await r.vuelta(req, qs); ir(res, app({ ok: p.k, n: n || '' })); } catch (e) { console.error('volver', p.k, e.code || '', tapar(e.message).slice(0, 200)); ir(res, app({ mal: p.k, msg: (e.st && e.st < 500 && e.message !== e.code ? tapar(e.message) : 'No se pudo completar la conexión. Probá de nuevo.').slice(0, 200) })); } }, { libre: true });
ruta('GET', '/conexiones', 'lector', async ({ s }) => ({ redes: Object.fromEntries(Object.entries(REDES).map(([k, r]) => [k, { falta: faltan(r) }])), conns: await q(`select id, kind, name, st, err, meta->$2 cuenta, (meta->>'vig')::float8 vig from conns where space=$1 order by made`, [s.space, 'cuenta']) }));
ruta('POST', '/conexiones/:id/borrar', 'admin', async ({ s, p }) => { const c = await conn(s.space, p.id), r = REDES[c.kind]; if (r && r.cortar) await r.cortar(c).catch(() => {}); await q('delete from conns where id=$1', [c.id]); await acto(s, '', 'desconectar', { red: c.kind }); return { ok: 1 }; }, { sinPlan: true });
