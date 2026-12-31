// Tarea diaria: actualiza todas las cuentas y avisa solo lo que cambió.
import { gunzipSync } from 'node:zlib';
import { q, one } from './base.js';
import { igual } from './claves.js';
import { ruta, mal, base } from './web.js';
import { sincronizar } from './conexiones.js';
import { avisar } from './otras.js';
import { cerrarError } from './registro.js';
import nucleo from './nucleo.js';
/* la ficha del cliente está comprimida y en partes, igual que la arma la Fábrica */
export async function ficha(space, id) { const h = await one('select data from docs where space=$1 and path=$2', [space, 'fichas/' + id]); if (!h || h.data.del || h.data.k !== 'c') return null; const P = await Promise.all(Array.from({ length: h.data.n }, (_, i) => one('select data from docs where space=$1 and path=$2', [space, `partes/${id}~${h.data.rev}~${i}`]))); if (P.some(p => !p)) return null; try { return JSON.parse(gunzipSync(Buffer.from(P.map(p => p.data.d).join(''), 'base64'), { maxOutputLength: 80e6 }).toString('utf8')); } catch { return null; } }
export async function decisiones(l) {
  const c = await ficha(l.space, l.client); if (!c) return null; const N = nucleo(c), R = await q(`select a.ad, a.name, a.goal, a.st, json_agg(json_build_object('a',x.a,'b',x.b,'s',x.s,'i',x.i,'c',x.c,'v',x.v,'rb',x.rb,'rm',x.rm,'rl',x.rl,'x',x.x,'f',x.f) order by x.a) h from ads a join lateral(select min(d)::text a, max(d)::text b, sum(s)::float s, sum(i)::float i, sum(c)::float c, sum(v)::float v, sum(rb)::float rb, sum(rm)::float rm, sum(rl)::float rl, sum(x)::float x, max(f)::float f from days d where d.space=a.space and d.kind=a.kind and d.acct=a.acct and d.ad=a.ad group by case when d>current_date-14 then d::text else 's'||((d-date '2000-01-03')/7)::text end) x on true where a.space=$1 and a.kind=$2 and a.acct=$3 and (a.st='ACTIVE' or a.kind<>'meta' and exists(select 1 from days y where y.space=a.space and y.kind=a.kind and y.acct=a.acct and y.ad=a.ad and y.d>current_date-4)) group by a.ad,a.name,a.goal,a.st`, [l.space, l.kind, l.acct]);
  return { cliente: c.name, D: R.map(a => ({ ad: a.ad, n: a.name, D: N.judge({ ...N.deRed({ goal: a.goal, h: typeof a.h === 'string' ? JSON.parse(a.h) : a.h }, l.kind), cur: l.cfg.cur || null }) })).filter(x => x.D && x.D.d) };
}
const DICE = { off: 'Apagar', up: 'Escalar', tired: 'Se gasta' };
export async function revisar(l) { const r = await decisiones(l); if (!r) return 0; const ant = l.cfg.avisado || {}, N = r.D.filter(x => DICE[x.D.d] && ant[x.ad] !== x.D.d), now = Object.fromEntries(r.D.map(x => [x.ad, x.D.d])); let n = 0; if (N.length) n = await avisar(l.space, { tipo: 'decisiones', titulo: `${r.cliente}: ${N.length === 1 ? 'hay 1 anuncio para mirar' : `hay ${N.length} anuncios para mirar`}`, lineas: [...N.slice(0, 12).map(x => `${DICE[x.D.d]}: ${x.n}. ${x.D.why}`), base() + '/app/#factoria'], datos: N.map(x => ({ anuncio: x.ad, nombre: x.n, decision: DICE[x.D.d], motivo: x.D.why })) }); if (n || !N.length) await q(`update links set cfg=cfg||$4 where space=$1 and client=$2 and kind=$3`, [l.space, l.client, l.kind, JSON.stringify({ avisado: now })]); return n; }
export async function vuelta(ms) {
  const fin = Date.now() + ms, o = { cuentas: 0, fallas: 0, avisos: 0 }; await q(`delete from hits where exp<now()`); await q(`delete from invites where exp<now()-interval '7 days'`); await q(`delete from ups where made<now()-interval '1 day'`);
  const L = await q(`select l.* from links l join spaces p on p.id=l.space join conns c on c.id=l.conn where p.active and c.st='ok' and (l.synced is null or l.synced<now()-interval '3 hours') order by l.synced nulls first limit 500`);
  for (const l of L) { if (Date.now() > fin - 15_000) break; try { const r = await sincronizar(l.space, l.client, l.kind, Math.min(fin - 10_000, Date.now() + 60_000)); if (!r.ocupado) o.cuentas++; if (r.listo && ['meta', 'tiktok', 'google'].includes(l.kind)) o.avisos += await revisar(await one('select * from links where space=$1 and client=$2 and kind=$3', [l.space, l.client, l.kind])); } catch (e) { o.fallas++; if (e.code === 'vencida') await avisar(l.space, { tipo: 'conexion', titulo: 'Se cortó una conexión', lineas: [`${l.name || l.kind}: ${e.message}`, base() + '/app/#conexiones'] }); else cerrarError(e); } }
  return o;
}
ruta('GET', '/reloj', 'todos', async ({ req }) => { const k = process.env.CRON_SECRET || ''; if (k.length < 16 || !igual(req.headers.authorization || '', 'Bearer ' + k)) mal(401, 'clave'); return vuelta(Number(process.env.RELOJ_MS) || 240_000); }, { libre: true });
