// El Vigía: una vez por día mira las campañas que subiste desde acá y te deja la decisión lista. Nunca prende anuncios y nunca toca nada sin tu clic.
import { q, one } from './base.js';
import { ruta, mal, str, base } from './web.js';
import { cambiar } from './fichas.js';
import { meta, todo, mio, pasa, porAnuncio, juntar, campDe } from './meta.js';
import { acto, caida, Afuera } from './conexiones.js';
import { correo, hayCorreo } from './correo.js';
import { tapar } from './registro.js';
import { acceso, crear } from './fondo.js';
import { DIARIO } from './pagos.js';
import { cuentas, decidir, plata } from './nucleo.js';
const pesos = (n, m) => plata(n, m), pl = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`, ENT = new Set(['CLP', 'COP', 'CRC', 'HUF', 'ISK', 'IDR', 'JPY', 'KRW', 'PYG', 'TWD', 'VND']);
export async function mirar(space, p, { a, tok }) {
  const camp = p.meta && p.meta.fin && await campDe(space, p.meta.k, a.id); if (!camp) return null; const R0 = p.e.resultados || {}, n = p.e.numeros && p.e.numeros.d && cuentas(p.e.numeros.d), cpa = R0.cpa || (n && a.moneda === p.partida.moneda ? n.cpa : 0); if (!(cpa > 0)) return null;
  const [L, ayer, ads] = await Promise.all([porAnuncio(tok, a.id, 'last_7d', camp), porAnuncio(tok, a.id, 'yesterday', camp), todo(tok, `/${camp}/ads`, { fields: 'id,name,effective_status,adset_id', limit: 200 }, 3)]), E = new Map(ads.map(x => [x.id, x])), prendido = x => (E.get(x.id) || {}).effective_status === 'ACTIVE', D = L.map(x => ({ ...x, ...decidir(x.gasto, x.ventas, cpa) })), A = [], m = a.moneda;
  for (const x of D.filter(x => x.d === 'apagar' && prendido(x))) A.push({ id: `v-ap-${x.id}`, t: `Apagar «${x.nombre}»`, q: `Gastó ${pesos(x.gasto, m)} en siete días y trajo ${pl(Math.round(x.ventas), 'venta')}. Buscabas una cada ${pesos(cpa, m)}.`, acc: { tipo: 'apagar', ad: x.id } });
  const S1 = new Map(); for (const x of D.filter(x => x.d === 'escalar' && prendido(x))) S1.set(x.adset, [...(S1.get(x.adset) || []), x]);
  for (const [ad, X] of S1) A.push({ id: `v-es-${ad}`, t: `Escalar «${X[0].nombre}»`, q: `${X.map(x => `${pl(Math.round(x.ventas), 'venta')} a ${pesos(x.cp, m)}`).join(' y ')}, por debajo de los ${pesos(cpa, m)} que buscás. La subida es del 20 % sobre su conjunto.`, acc: { tipo: 'escalar', adset: ad } });
  for (const x of ads.filter(x => ['DISAPPROVED', 'WITH_ISSUES'].includes(x.effective_status))) A.push({ id: `v-re-${x.id}`, t: `Meta frenó «${x.name}»`, q: x.effective_status === 'DISAPPROVED' ? 'Lo rechazó. Abrí el Administrador para ver el motivo y pedile al agente de Anuncios que lo corrija.' : 'Tiene un problema de entrega. Abrí el Administrador para ver cuál.' });
  const g = L.reduce((s, x) => s + x.gasto, 0), v = L.reduce((s, x) => s + x.ventas, 0); if (g >= 3 * cpa && !v) A.push({ id: `v-me-${camp}`, t: 'Gasta y no registra ventas', q: `Van ${pesos(g, m)} sin una sola compra en Meta. Antes de culpar a los anuncios, hacé una compra de prueba y mirá Medición.` });
  if (ads.some(x => x.effective_status === 'ACTIVE') && g > 0 && !ayer.reduce((s, x) => s + x.gasto, 0)) A.push({ id: `v-en-${camp}`, t: 'Ayer no gastó nada', q: 'Hay anuncios prendidos y no se mostraron. Suele ser el medio de pago, el límite de la cuenta o una revisión.' });
  for (const x of L.filter(x => x.frec >= 4 && prendido(x)).slice(0, 2)) A.push({ id: `v-fr-${x.id}`, t: `«${x.nombre}» se está repitiendo`, q: `Cada persona lo vio ${x.frec.toLocaleString('es-AR', { maximumFractionDigits: 1 })} veces en la semana. Prepará un concepto nuevo antes de que se agote.` });
  return { T: juntar(L), D, A, cpa, firma: D.filter(x => x.d !== 'nada').map(x => x.nombre + x.d).sort().join('|') };
}
export async function vigilar(hasta = Date.now() + 150_000) {
  const C = await q(`select space, id, st from conns where kind='meta' and meta ? 'cuenta' and coalesce((meta->>'vig')::numeric,0) < $1 order by coalesce((meta->>'vig')::numeric,0) limit 400`, [Date.now() - 20 * 36e5]); let n = 0, av = 0;
  for (const c of C) {
    if (Date.now() > hasta) break; await q(`update conns set meta=meta||$2 where id=$1`, [c.id, JSON.stringify({ vig: Date.now() })]); if (!await acceso(c.space)) continue;
    const P = (await q(`select data from docs where space=$1 and path like 'proyectos/%' and data->'meta'->>'fin' is not null`, [c.space])).map(x => x.data).slice(0, 12); if (!P.length) continue; n++; const nuevos = []; let M, cae = '';
    try { M = await mio({ space: c.space }); } catch (e) { cae = e.message; }
    for (const p of P) try {
      const r = cae ? null : await mirar(c.space, p, M); if (cae) { nuevos.push(...await dejar(c.space, p, [{ id: `v-co-${p.id}`, t: 'Meta se desconectó', q: 'El Vigía no puede leer tus campañas. Volvé a dar el permiso en Conexiones.' }])); continue; } if (!r) continue;
      let cambio = false; await cambiar(c.space, 'proyectos/' + p.id, d => { const e = d.e.resultados ||= {}; cambio = (e.fir || '') !== r.firma || !e.tabla; e.tabla = r.T; e.cpa = r.cpa; e.auto = Date.now(); if (cambio) { e.fir = r.firma; e.t = Date.now(); e.ok = 0; delete e.d; delete e.hecho; } });
      nuevos.push(...await dejar(c.space, p, r.A));
      /* la próxima ronda se prepara sola si lo pediste: queda para revisar, no se sube nada */
      if (cambio && p.pil && p.pil.ronda && r.D.some(x => x.d === 'escalar' || x.d === 'apagar')) { const u = await one(`select user_id from members where space=$1 order by case role when 'admin' then 0 else 1 end limit 1`, [c.space]); await crear(c.space, u.user_id, p.id, { solo: ['angulos', 'anuncios'], ritmo: p.pil.ritmo }).catch(() => {}); }
    } catch (e) { console.error('vigia', e.code || e.name, tapar(e.message).slice(0, 200)); if (e instanceof Afuera && e.code === 'limite') break; if (e instanceof Afuera && e.code === 'vencida') { cae = e.message; await caida(c.id, e.message); nuevos.push(...await dejar(c.space, p, [{ id: `v-co-${p.id}`, t: 'Meta se desconectó', q: 'El Vigía no puede leer tus campañas. Volvé a dar el permiso en Conexiones.' }])); } }
    av += nuevos.length; if (nuevos.length && hayCorreo()) { const u = await one(`select u.email from members m join users u on u.id=m.user_id where m.space=$1 and m.role='admin' order by u.made limit 1`, [c.space]); if (u) await correo(u.email, nuevos.length === 1 ? nuevos[0].t : `${nuevos.length} decisiones para hoy`, nuevos.slice(0, 5).map(x => `${x.t}. ${x.q}`).join(' '), 'Ver y decidir', base() + '/app/#mapa').catch(() => {}); }
  } return { miradas: n, avisos: av };
}
/* un aviso por cosa: si ya lo viste, no vuelve hasta dentro de cuatro días. Los que dejaron de ser ciertos se van. */
async function dejar(space, p, A) {
  const N = []; for (const a of A) { let nuevo = false; await cambiar(space, 'avisos/' + a.id, d => { if (d.t && (!d.visto || Date.now() - (d.vto || 0) < 4 * 864e5)) { if (d.visto || d.q === a.q) return false; d.q = a.q; return; } nuevo = true; Object.assign(d, { visto: 0, hecho: null, p: p.id, ...a, acc: a.acc || null, de: Date.now() }); }, 1); if (nuevo) N.push(a); }
  const van = A.map(a => 'avisos/' + a.id); await q(`delete from docs where space=$1 and path like 'avisos/v-%' and data->>'p'=$2 and coalesce(data->>'visto','0')='0' and not (path = any($3))`, [space, p.id, van]); return N;
}
DIARIO.push(vigilar);
/* ---------- la decisión: primero se muestra qué va a cambiar, después se hace ---------- */
async function caso(s, id) {
  const r = await one('select data from docs where space=$1 and path=$2', [s.space, 'avisos/' + str(id, 120)]), a = r && r.data; if (!a || !a.acc) mal(404, 'aviso', 'Ese aviso ya no está.'); if (a.hecho) mal(409, 'hecho', 'Eso ya se hizo.'); const { a: cta, tok } = await mio(s), p = await one('select data from docs where space=$1 and path=$2', [s.space, 'proyectos/' + a.p]), camp = p && p.data.meta && await campDe(s.space, p.data.meta.k, cta.id) || mal(409, 'campana', 'Esa campaña no es de la cuenta que tenés elegida.');
  const id1 = String(a.acc.tipo === 'apagar' ? a.acc.ad : a.acc.adset); if (!/^\d{1,25}$/.test(id1)) mal(400, 'id'); const x = await meta(tok, '/' + id1, { fields: 'id,name,campaign_id,effective_status' + (a.acc.tipo === 'escalar' ? ',daily_budget' : '') }); if (String(x.campaign_id) !== String(camp)) mal(403, 'ajeno', 'Eso no es parte de la campaña que subiste desde acá.');
  if (a.acc.tipo === 'apagar') return { a, tok, x, que: `Se pausa el anuncio «${x.name}». Los demás siguen igual. Lo podés volver a prender desde el Administrador de anuncios.`, boton: 'Pausar el anuncio' };
  const hoy = Number(x.daily_budget); if (!(hoy > 0)) mal(409, 'presupuesto', 'El presupuesto de este conjunto se maneja desde la campaña. Subilo en el Administrador de anuncios.'); if (await one(`select 1 ok from acts where space=$1 and what='escalar' and data->>'id'=$2 and at>now()-interval '44 hours'`, [s.space, id1])) mal(409, 'pronto', 'Ese conjunto ya subió hace menos de dos días. Dejá que Meta se acomode antes de volver a subirlo.');
  const u = ENT.has(cta.moneda) ? 1 : 100, va = Math.round(hoy * 1.2); return { a, tok, x, hoy, va, que: `El conjunto «${x.name}» pasa de ${pesos(hoy / u, cta.moneda)} a ${pesos(va / u, cta.moneda)} por día. Es gasto real desde ahora.`, boton: 'Subir 20 %' };
}
ruta('GET', '/vigia/:id', 'admin', pasa(async ({ s, p }) => { const { que, boton, a, va } = await caso(s, p.id); return { t: a.t, q: a.q, que, boton, va }; }));
ruta('POST', '/vigia/:id', 'admin', pasa(async ({ s, p, b }) => {
  const c = await caso(s, p.id), tipo = c.a.acc.tipo; if (tipo === 'escalar' && Number(b.va) !== c.va) mal(409, 'cambio', 'El presupuesto cambió mientras lo mirabas. Abrilo de nuevo.'); await acto(s, c.a.p, tipo, { id: c.x.id, n: c.x.name, de: c.hoy, a: c.va }); await meta(c.tok, '/' + c.x.id, tipo === 'apagar' ? { status: 'PAUSED' } : { daily_budget: c.va }, { post: 1 });
  await cambiar(s.space, 'avisos/' + p.id, d => { d.visto = 1; d.vto = Date.now(); d.hecho = Date.now(); }); await cambiar(s.space, 'proyectos/' + c.a.p, d => { d.diario = [{ t: Date.now(), e: 'resultados', m: tipo === 'apagar' ? `Pausaste «${c.x.name}»` : `Subiste 20 % «${c.x.name}»` }, ...(d.diario || [])].slice(0, 40); }); return { ok: 1 };
}));
