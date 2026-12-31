// Los agentes trabajando en el servidor: siguen aunque cierres la compu.
// Una función dura pocos minutos, así que el trabajo va por tramos. Cada respuesta de la IA queda guardada: al retomar, lo ya hecho no se vuelve a pagar.
import { q, one } from './base.js';
import { ruta, mal, str, base } from './web.js';
import { uid, sha, hmac, igual } from './claves.js';
import { freno } from './cuentas.js';
import { llamar, hayTope } from './ia.js';
import { cambiar } from './fichas.js';
import { correo, hayCorreo } from './correo.js';
import { tapar } from './registro.js';
import { DIARIO } from './pagos.js';
import { PILOTO, RITMO, ESTA, piloto, ponerEn, anotar } from './nucleo.js';
const TRAMO = () => (Number(process.env.FONDO_TRAMO) || 180) * 1000, DURO = () => TRAMO() + 95_000, firma = id => hmac(process.env.APP_SECRET || '', 'fondo|' + id), VIVO = `st='va' and (desde is null or desde<=now()) and (llave is null or beat<now()-interval '45 seconds')`;
export async function acceso(space) { const r = await one(`select p.budget, p.active, coalesce(s.until>now(), false) or exists(select 1 from members m join users u on u.id=m.user_id where m.space=p.id and u.boss) ok from spaces p left join subs s on s.space=p.id where p.id=$1`, [space]); return r && r.active && r.ok ? r : null; }
/* le avisa al propio servidor que siga, sin esperar a que termine */
export const patear = id => fetch(base() + '/api/fondo/seguir', { method: 'POST', headers: { 'content-type': 'application/json', 'x-fondo': firma(id) }, body: JSON.stringify({ id }), signal: AbortSignal.timeout(8000) }).then(r => { r.body && r.body.cancel().catch(() => {}); }, () => {});
export async function crear(space, user, p, o = {}) {
  const d = await one('select data from docs where space=$1 and path=$2', [space, 'proyectos/' + p]); if (!d) mal(404, 'proyecto', 'Ese proyecto todavía no está guardado en tu cuenta. Esperá unos segundos y probá de nuevo.'); const lim = L => (Array.isArray(L) ? L : []).filter(x => PILOTO.includes(x));
  if ((await one(`select count(*)::int n from jobs where space=$1 and st='va' and p<>$2`, [space, p])).n >= 3) mal(409, 'muchos', 'Ya hay tres proyectos trabajando a la vez. Esperá a que termine uno.');
  const id = uid(), r = await q(`insert into jobs(id,space,p,user_id,opt) values($1,$2,$3,$4,$5) on conflict do nothing returning id`, [id, space, p, user, JSON.stringify({ frena: lim(o.frena), solo: o.solo ? lim(o.solo) : null, ritmo: Object.hasOwn(RITMO, String(o.ritmo)) ? o.ritmo : undefined })]); if (!r.length) mal(409, 'ya', 'Los agentes ya están trabajando en este proyecto.'); await patear(id); return id;
}
const cerrar = async (j, st, res) => { await q(`update jobs set st=$3, res=$4, ev='{}', llave=null, fin=now() where id=$1 and llave=$2`, [j.id, j.llave, st, JSON.stringify(res)]); await q('delete from calls where job=$1', [j.id]); };
const dormir = (ms, s) => new Promise((ok, no) => { const t = setTimeout(ok, ms), f = () => { clearTimeout(t); no(Object.assign(new Error('cancelled'), { code: 'cancelled' })); }; if (s) s.aborted ? f() : s.addEventListener('abort', f, { once: true }); });
export async function seguir(id) {
  const j = await one(`update jobs set llave=$2, beat=now() where id=$1 and ${VIVO} returning *`, [id, uid()]); if (!j) return { nada: 1 }; const T0 = Date.now(), ctl = new AbortController(), path = 'proyectos/' + j.p, ac = await acceso(j.space); if (!ac) { await cerrar(j, 'mal', { msg: 'Tu acceso está vencido.' }); return { st: 'mal' }; }
  const s = { space: j.space, uid: j.user_id, budget: ac.budget }; let P = (await one('select data from docs where space=$1 and path=$2', [j.space, path]) || {}).data || null, pausa = false, perdido = false, sucio = false; const EV = {}, met = (await q(`select data from docs where space=$1 and path like 'metodo/%'`, [j.space])).map(x => x.data), cola = [];
  /* late cada pocos segundos: guarda por dónde va, trae lo que cambiaste vos y se entera si lo frenaste */
  const latir = async () => { const r = await q(`update jobs set beat=now(), ev=$3 where id=$1 and llave=$2 and st='va' returning 1`, [j.id, j.llave, JSON.stringify(EV)]); sucio = false; if (!r.length) { perdido = true; ctl.abort(); } }, iv = setInterval(() => latir().catch(() => {}), 4000), iv2 = setInterval(() => sucio && latir().catch(e => console.error('late', e.message)), 800), fin = setTimeout(() => { pausa = true; ctl.abort(); }, DURO());
  const corta = () => { pausa = true; throw Object.assign(new Error('pausa'), { code: 'cancelled' }); }, veces = new Map();
  const o = {
    signal: ctl.signal, metodo: met, ritmo: j.opt.ritmo, frena: j.opt.frena || [], solo: j.opt.solo || undefined, leer: () => P,
    espera: (ms, sg) => Date.now() - T0 + ms > TRAMO() ? corta() : dormir(ms, sg),
    ev: e => { if (['lista', 'falla'].includes(e.f)) delete EV[e.e]; else { const v = EV[e.e] ||= { t0: Date.now(), L: [] }; Object.assign(v, { f: e.f, m: e.m }); if (v.L[0] !== e.m) v.L = [e.m, ...v.L].slice(0, 6); if (e.l) v.l = e.l; } sucio = true; if (e.f === 'falla') cola.push(cambiar(j.space, path, d => { anotar(d, e.e, 'No pudo terminar'); }).then(d => { if (d) P = d; }).catch(() => {})); },
    pedir: async (prompt, x = {}) => {
      const h0 = sha((x.webSearch ? 'w' : '') + prompt), n = veces.get(h0) || 0; veces.set(h0, n + 1); const h = h0 + ':' + n, ya = await one('select data from calls where job=$1 and h=$2', [j.id, h]); if (ya) return ya.data; if (Date.now() - T0 > TRAMO()) corta();
      if (!await one(`select 1 ok from jobs where id=$1 and llave=$2 and st='va'`, [j.id, j.llave])) { perdido = true; ctl.abort(); throw Object.assign(new Error('cancelled'), { code: 'cancelled' }); }
      const r = await llamar(s, prompt, { ...x, signal: ctl.signal }); await q('insert into calls(job,h,data) values($1,$2,$3) on conflict do nothing', [j.id, h, JSON.stringify(r)]); return r;
    },
    poner: async (e, r) => { if (perdido) throw Object.assign(new Error('cancelled'), { code: 'cancelled' }); const d = await cambiar(j.space, path, d => { d.e ||= {}; ponerEn(d, e, r); anotar(d, e, 'Entregó', { nota: r.rv ? r.rv.nota : null }); }); if (!d) { perdido = true; ctl.abort(); } P = d; }
  };
  const traer = setInterval(() => one('select data from docs where space=$1 and path=$2', [j.space, path]).then(r => { if (!r) { perdido = true; ctl.abort(); } else if (!P || (r.data.upd || 0) >= (P.upd || 0)) P = r.data; }).catch(() => {}), 5000);
  let out; try {
    const r = await piloto(o); await Promise.all(cola); const st = r.freno ? 'freno' : r.esperan.length ? 'espera' : r.mal.length ? 'incompleto' : 'listo'; await cerrar(j, st, r); out = { st }; await avisar(j, st, r, P).catch(() => {});
  } catch (e) {
    if (perdido) out = { st: 'parado' }; else if (pausa) { await q('update jobs set llave=null, ev=$3 where id=$1 and llave=$2', [j.id, j.llave, JSON.stringify(EV)]); await patear(j.id); out = { st: 'sigue' }; }
    else if (['tope', 'sampling_disabled'].includes(e.code)) { const r = { msg: e.code === 'tope' ? e.message : 'La IA no está disponible en este momento.' }; await cerrar(j, 'mal', r); out = { st: 'mal' }; await avisar(j, 'mal', r, P).catch(() => {}); }
    else { console.error('fondo', e.code || e.name, tapar(e.message).slice(0, 200)); const n = j.vueltas + 1; if (n > 8) { await cerrar(j, 'mal', { msg: 'Se cortó varias veces. Tocá Seguir para retomar donde quedó.' }); out = { st: 'mal' }; } else { await q(`update jobs set llave=null, vueltas=$3, desde=now()+$4*interval '1 minute' where id=$1 and llave=$2`, [j.id, j.llave, n, e.code === 'rate_limited' ? 5 * n : 1]); out = { st: 'despues' }; } }
  } finally { [iv, iv2, traer].forEach(clearInterval); clearTimeout(fin); } return out;
}
/* si no estás mirando, te llega un mail con lo que hay para decidir */
async function avisar(j, st, r, p) {
  if (!hayCorreo() || !p) return; const u = await one(`select u.email from jobs j join users u on u.id=j.user_id where j.id=$1 and j.vista<now()-interval '90 seconds'`, [j.id]); if (!u) return; const n = L => L.map(x => ESTA(x).n).join(', ');
  const t = st === 'espera' ? `En ${p.nombre} los agentes llegaron hasta donde les pediste. Falta tu decisión en: ${n(r.esperan)}.` : st === 'freno' ? `En ${p.nombre} frenaron antes de seguir. ${r.freno.m}` : st === 'mal' ? `En ${p.nombre} no pudieron seguir. ${r.msg}` : `En ${p.nombre} quedó para revisar: ${n(r.hechas) || 'todo al día'}.${r.mal && r.mal.length ? ` No pudieron terminar: ${n(r.mal)}.` : ''}`;
  await correo(u.email, st === 'espera' ? 'Te esperan para seguir' : st === 'freno' ? 'Los agentes frenaron' : st === 'mal' ? 'El trabajo se cortó' : 'Los agentes terminaron', t, 'Abrir el proyecto', base() + '/app/#mapa');
}
export async function reanudar() { const L = await q(`select id from jobs where ${VIVO} and made>now()-interval '2 days' order by made limit 20`); await Promise.all(L.map(x => patear(x.id))); return { retomados: L.length }; }
DIARIO.push(reanudar, async () => { await q(`delete from jobs where fin<now()-interval '14 days' or made<now()-interval '30 days'`); return {}; });
ruta('POST', '/fondo', 'editor', async ({ s, b }) => { await freno('fon:' + s.uid, 30, 3600); await hayTope(s); return { id: await crear(s.space, s.uid, str(b.p, 120), b) }; });
ruta('GET', '/fondo/:p', 'lector', async ({ s, p }) => { const j = await one(`update jobs set vista=now() where id=(select id from jobs where space=$1 and p=$2 order by made desc limit 1) returning id, st, ev, res, fin, made, (${VIVO}) dormido, desde`, [s.space, p.p]); if (!j) return { st: 'nada' }; if (j.dormido) await patear(j.id); return { id: j.id, st: j.st, ev: j.ev, res: j.res, desde: j.st === 'va' && j.desde && new Date(j.desde) > new Date() ? j.desde : null }; });
ruta('POST', '/fondo/parar', 'editor', async ({ s, b }) => { const L = await q(`update jobs set st='parado', ev='{}', llave=null, fin=now() where space=$1 and p=$2 and st='va' returning id`, [s.space, str(b.p, 120)]); for (const x of L) await q('delete from calls where job=$1', [x.id]); return { ok: 1, n: L.length }; });
ruta('POST', '/fondo/seguir', 'todos', async ({ req, res, b }) => { const id = str(b.id, 40); if (!process.env.APP_SECRET || !igual(String(req.headers['x-fondo'] || ''), firma(id))) mal(401, 'firma'); /* contesta enseguida y sigue trabajando con la conexión abierta */ res.writeHead(200, { 'Content-Type': 'text/plain' }); res.flushHeaders(); res.write(' '); const t0 = Date.now(); try { await seguir(id); /* si quedó para más tarde (la IA pidió esperar), espera acá y se vuelve a llamar: sigue aunque nadie tenga la página abierta */ const j = await one(`select extract(epoch from desde-now())::float8 f from jobs where id=$1 and st='va' and llave is null and desde>now()`, [id]); if (j) { const m = Math.min(j.f * 1000 + 500, 285_000 - (Date.now() - t0)); if (m > 0) await dormir(m); await patear(id); } } catch (e) { console.error('fondo', e.code || e.name); } res.end(); }, { libre: true });
