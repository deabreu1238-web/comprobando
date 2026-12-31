// Personas, espacios, invitaciones y sesiones.
import { q, one, tx } from './base.js';
import { azar, uid, sha, igual, guardarPass, verPass, secretOk } from './claves.js';
import { hayCorreo, correo } from './correo.js';
import { prueba } from './planes.js';
import { ruta, mal, str, json, galleta, SES, cookies, ipDe, base } from './web.js';
const DIAS = 30, NIVEL = { lector: 1, editor: 2, admin: 3 };
export const ROLES = Object.keys(NIVEL);
export const alcanza = (r, m) => (NIVEL[r] || 0) >= (NIVEL[m] || 9);
/* freno por ventana de tiempo, compartido entre instancias */
export async function freno(k, max, seg, msg) { const r = await one(`insert into hits(k,n,exp) values($1,1,now()+$2*interval '1 second') on conflict(k) do update set n=case when hits.exp<now() then 1 else hits.n+1 end, exp=case when hits.exp<now() then excluded.exp else hits.exp end returning n`, [k, seg]); if (r.n > max) mal(429, 'rate_limited', msg || 'Demasiados pedidos seguidos. Esperá un momento.'); }
export const mail = v => { const m = str(v, 200).toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) mal(400, 'mail', 'Ese mail no parece válido.'); return m; };
export const passOk = p => { if (typeof p !== 'string' || p.length < 10 || p.length > 200) mal(400, 'pass', 'La contraseña tiene que tener al menos 10 caracteres.'); return p; };
export async function sesion(req) {
  const t = cookies(req)[SES()]; if (!t) return null;
  const s = await one(`select s.h, s.space, u.id uid, u.email, u.name, u.boss, m.role, p.name sname, p.budget, p.active, b.st bst, b.plan, b.until, b.trial from sessions s join users u on u.id=s.user_id left join members m on m.user_id=u.id and m.space=s.space left join spaces p on p.id=s.space left join subs b on b.space=s.space where s.h=$1 and s.exp>now()`, [sha(t)]); if (!s) return null;
  if (s.space && !s.role) s.space = null; s.acceso = s.boss || !!(s.until && new Date(s.until) > new Date()); return s;
}
const primero = u => one('select m.space from members m join spaces p on p.id=m.space where m.user_id=$1 and p.active order by p.made limit 1', [u]);
export async function abrirSes(res, u, space) { const t = azar(); await q(`delete from sessions where exp<now()`); await q(`insert into sessions(h,user_id,space,exp) values($1,$2,$3,now()+$4*interval '1 day')`, [sha(t), u, space, DIAS]); res.setHeader('Set-Cookie', [galleta(SES(), t, DIAS * 86400), galleta('ramal_esp', space || '', DIAS * 86400, true)]); }
const yo = async s => ({ acceso: s.acceso, plan: s.plan, hasta: s.until, prueba: !!s.trial, estado: s.bst || '', mail: s.email, nombre: s.name, jefe: s.boss, espacio: s.space && { id: s.space, nombre: s.sname, rol: s.role }, espacios: await q('select p.id, p.name nombre, m.role rol from members m join spaces p on p.id=m.space where m.user_id=$1 and p.active order by p.name', [s.uid]) });

ruta('GET', '/estado', 'todos', async () => { const falta = []; if (!secretOk()) falta.push('APP_SECRET'); if (!process.env.DATABASE_URL && !process.env.BASE_LOCAL) falta.push('DATABASE_URL'); let listo = false; if (!falta.length) listo = !!(await one('select 1 from users limit 1')); if (!listo && !(process.env.SETUP_KEY || '').length) falta.push('SETUP_KEY'); return { listo, falta, marca: process.env.BRAND_NAME || 'Ramal', registro: listo && !(await one(`select 1 from settings where k='cerrado'`)), correo: hayCorreo(), prueba: listo && hayCorreo() ? (await prueba()).dias : 0 }; });
ruta('POST', '/inicio', 'todos', async ({ b, req, res }) => {
  await freno('ini:' + ipDe(req), 10, 900); const k = process.env.SETUP_KEY || ''; if (k.length < 12) mal(503, 'sin_clave', 'Falta SETUP_KEY en el servidor, o tiene menos de 12 caracteres.'); if (!igual(b.clave || '', k)) mal(403, 'clave', 'Esa clave de instalación no es la que cargaste en el servidor.');
  const e = mail(b.mail), h = await guardarPass(passOk(b.pass)), u = uid(), s = uid();
  await tx(async t => { await t('select pg_advisory_xact_lock(88121)'); if ((await t('select 1 from users limit 1')).length) mal(409, 'ya', 'Este sitio ya tiene dueño. Entrá con tu cuenta.'); await t('insert into users(id,email,name,pass,boss,verified) values($1,$2,$3,$4,true,true)', [u, e, str(b.nombre, 80), h]); await t('insert into spaces(id,name,budget) values($1,$2,100)', [s, str(b.agencia, 80) || 'Mi espacio']); await t('insert into members values($1,$2,$3)', [s, u, 'admin']); });
  await abrirSes(res, u, s); return { ok: 1 };
});
ruta('POST', '/entrar', 'todos', async ({ b, req, res }) => {
  const e = str(b.mail, 200).toLowerCase(), M = 'Demasiados intentos. Esperá 15 minutos.'; await freno('ent:' + ipDe(req), 40, 900, M); await freno('ent:' + sha(e), 10, 900, M);
  const u = await one('select * from users where email=$1', [e]); if (!await verPass(b.pass || '', u && u.pass)) mal(401, 'datos', 'El mail o la contraseña no coinciden.'); if (!u.verified) { await avisarAlta(u); mal(403, 'verificar', 'Falta confirmar tu mail. Te mandamos otro link recién: revisá también el correo no deseado.'); } await q('delete from hits where k=$1', ['ent:' + sha(e)]);
  const s = await primero(u.id); await abrirSes(res, u.id, s && s.space); return { ok: 1 };
});
ruta('POST', '/salir', 'cuenta', async ({ s, res }) => { await q('delete from sessions where h=$1', [s.h]); res.setHeader('Set-Cookie', [galleta(SES(), '', 0), galleta('ramal_esp', '', 0, true)]); return { ok: 1 }; });
ruta('GET', '/yo', 'cuenta', ({ s }) => yo(s));
ruta('POST', '/yo/pass', 'cuenta', async ({ s, b }) => { await freno('pas:' + s.uid, 10, 900); const u = await one('select pass from users where id=$1', [s.uid]); if (!await verPass(b.actual || '', u.pass)) mal(403, 'pass', 'Esa no es tu contraseña actual.'); await q('update users set pass=$2 where id=$1', [s.uid, await guardarPass(passOk(b.nueva))]); await q('delete from sessions where user_id=$1 and h<>$2', [s.uid, s.h]); return { ok: 1 }; });
ruta('POST', '/espacio', 'cuenta', async ({ s, b, res }) => { const m = await one('select m.space from members m join spaces p on p.id=m.space where m.user_id=$1 and m.space=$2 and p.active', [s.uid, str(b.id)]); if (!m) mal(403, 'espacio', 'No tenés acceso a ese espacio.'); await q('update sessions set space=$2 where h=$1', [s.h, m.space]); res.setHeader('Set-Cookie', galleta('ramal_esp', m.space, DIAS * 86400, true)); return { ok: 1 }; });

/* invitaciones: el link se muestra una sola vez y solo se guarda su huella */
export async function link(o) { const t = azar(24); await q(`insert into invites(h,kind,space,role,user_id,by_id,exp) values($1,$2,$3,$4,$5,$6,now()+$7*interval '1 hour')`, [sha(t), o.kind, o.space || null, o.role || null, o.user || null, o.by, o.h]); return base() + '/entrar#' + ({ reset: 'clave=', alta: 'confirmar=' }[o.kind] || 'invitacion=') + t; }
export const inv = async t => await one('select i.*, p.name sname from invites i left join spaces p on p.id=i.space where h=$1 and exp>now()', [sha(str(t))]) || mal(404, 'link', 'Ese link ya se usó o venció. Pedí uno nuevo.');
ruta('POST', '/invitacion/ver', 'todos', async ({ b, req }) => { await freno('inv:' + ipDe(req), 30, 900); const i = await inv(b.t); return { espacio: i.sname, rol: i.role, tipo: i.kind }; });
ruta('POST', '/invitacion/usar', 'todos', async ({ b, req, res }) => {
  await freno('inv:' + ipDe(req), 30, 900); const i = await inv(b.t);
  if (i.kind === 'alta') mal(404, 'link', 'Ese link es para confirmar tu mail.'); if (i.kind === 'reset') { const h = await guardarPass(passOk(b.pass)); await tx(async t => { if (!(await t('delete from invites where h=$1 returning h', [i.h])).length) mal(404, 'link', 'Ese link ya se usó.'); await t('update users set pass=$2 where id=$1', [i.user_id, h]); await t('delete from sessions where user_id=$1', [i.user_id]); }); const s = await primero(i.user_id); await abrirSes(res, i.user_id, s && s.space); return { ok: 1 }; }
  const e = mail(b.mail), old = await one('select id,pass from users where email=$1', [e]); let u;
  if (old) { await freno('ent:' + sha(e), 10, 900); if (!await verPass(b.pass || '', old.pass)) mal(401, 'datos', 'Ese mail ya tiene cuenta. Poné la contraseña que ya usás.'); u = old.id; } else { u = uid(); }
  const h = old ? null : await guardarPass(passOk(b.pass)); await tx(async t => { if (!(await t('delete from invites where h=$1 returning h', [i.h])).length) mal(404, 'link', 'Ese link ya se usó.'); if (!old) await t('insert into users(id,email,name,pass,verified) values($1,$2,$3,$4,true)', [u, e, str(b.nombre, 80), h]); await t('insert into members values($1,$2,$3) on conflict do nothing', [i.space, u, i.role]); });
  await abrirSes(res, u, i.space); return { ok: 1 };
});

/* gente de este espacio */
const mes = `date_trunc('month', now())`;
export const gastado = async space => Number((await one(`select coalesce(sum(usd),0) t from usage where space=$1 and at>=${mes}`, [space])).t);
ruta('GET', '/equipo', 'admin', async ({ s }) => ({ gente: await q('select u.id, u.name nombre, u.email mail, m.role rol from members m join users u on u.id=m.user_id where m.space=$1 order by u.made', [s.space]), gastado: await gastado(s.space), tope: Number(s.budget) }));
ruta('POST', '/equipo/invitar', 'jefe', async ({ s, b }) => { if (!['admin', 'editor'].includes(b.rol)) mal(400, 'rol'); await freno('gen:' + s.uid, 40, 3600); return { link: await link({ kind: 'invite', space: s.space, role: b.rol, by: s.uid, h: 72 }) }; });
const ultimo = async (t, sp, u) => { await t('select pg_advisory_xact_lock(hashtext($1))', ['m' + sp]); if (!(await t(`select 1 from members where space=$1 and role='admin' and user_id<>$2 limit 1`, [sp, u])).length) mal(409, 'ultimo', 'Tiene que quedar al menos un administrador.'); };
ruta('POST', '/equipo/rol', 'admin', async ({ s, b }) => { if (!['admin', 'editor'].includes(b.rol)) mal(400, 'rol'); await tx(async t => { if (b.rol !== 'admin') await ultimo(t, s.space, str(b.id)); await t('update members set role=$3 where space=$1 and user_id=$2', [s.space, str(b.id), b.rol]); }); return { ok: 1 }; });
ruta('POST', '/equipo/sacar', 'admin', async ({ s, b }) => { await tx(async t => { await ultimo(t, s.space, str(b.id)); await t('delete from members where space=$1 and user_id=$2', [s.space, str(b.id)]); await t('update sessions set space=null where space=$1 and user_id=$2', [s.space, str(b.id)]); }); return { ok: 1 }; });


/* ---------- registro abierto ----------
   Con correo configurado, la cuenta arranca al confirmar el mail y recién ahí corre la prueba gratis. Sin correo no hay prueba: se entra y se paga. */
async function avisarAlta(u) { await freno('mai:' + u.id, 5, 3600, 'Ya te mandamos varios mails. Esperá una hora.'); const l = await link({ kind: 'alta', user: u.id, by: u.id, h: 48 }); await correo(u.email, 'Confirmá tu mail', 'Tocá el botón para confirmar tu mail y empezar.', 'Confirmar y empezar', l); }
ruta('POST', '/registro', 'todos', async ({ b, req, res }) => {
  await freno('reg:' + ipDe(req), 8, 3600, 'Demasiados registros seguidos desde tu conexión. Probá más tarde.'); if (await one(`select 1 from settings where k='cerrado'`)) mal(403, 'cerrado', 'El registro está cerrado por ahora.'); if (!(await one('select 1 from users limit 1'))) mal(409, 'instalar', 'Falta terminar la instalación.');
  const e = mail(b.mail), h = await guardarPass(passOk(b.pass)); if (b.acepto !== true && b.acepto !== 'on') mal(400, 'acepto', 'Para crear la cuenta tenés que aceptar los términos.'); const old = await one('select * from users where email=$1', [e]);
  if (old) { if (!hayCorreo()) mal(409, 'existe', 'Ese mail ya tiene cuenta. Entrá con tu contraseña.'); if (old.verified) { await freno('mai:' + old.id, 5, 3600); await correo(e, 'Ya tenés una cuenta', 'Alguien quiso registrarse con tu mail, y ya tenés cuenta. Si fuiste vos, entrá o pedí una contraseña nueva.', 'Entrar', base() + '/entrar'); } else await avisarAlta(old); return { revisa: 1 }; }
  const u = uid(), s = uid(); await tx(async t => { await t('insert into users(id,email,name,pass,verified) values($1,$2,$3,$4,$5)', [u, e, str(b.nombre, 80), h, !hayCorreo()]); await t('insert into spaces(id,name,budget) values($1,$2,0)', [s, str(b.nombre, 80) || e.split('@')[0]]); await t('insert into members values($1,$2,$3)', [s, u, 'admin']); await t('insert into subs(space,st) values($1,$2)', [s, 'nueva']); });
  if (hayCorreo()) { await avisarAlta({ id: u, email: e }); return { revisa: 1 }; } await abrirSes(res, u, s); return { ok: 1, pagar: 1 };
});
ruta('POST', '/confirmar', 'todos', async ({ b, req, res }) => {
  await freno('inv:' + ipDe(req), 30, 900); const i = await inv(b.t); if (i.kind !== 'alta') mal(404, 'link', 'Ese link no es para confirmar un mail.'); const m = await primero(i.user_id), P = await prueba();
  await tx(async t => { if (!(await t('delete from invites where h=$1 returning h', [i.h])).length) mal(404, 'link', 'Ese link ya se usó.'); const u = await t('update users set verified=true where id=$1 and not verified returning id', [i.user_id]); if (u.length && P.dias > 0 && m) { await t(`update subs set st='prueba', trial=true, until=now()+$2*interval '1 day' where space=$1 and st='nueva'`, [m.space, P.dias]); await t('update spaces set budget=$2 where id=$1', [m.space, P.usd]); } });
  await abrirSes(res, i.user_id, m && m.space); return { ok: 1, prueba: P.dias };
});
ruta('POST', '/olvide', 'todos', async ({ b, req }) => { await freno('olv:' + ipDe(req), 8, 3600); if (!hayCorreo()) mal(503, 'correo', 'Este sitio no manda mails. Pedile un link nuevo a quien te dio el acceso.'); const u = await one('select id,email from users where email=$1', [str(b.mail, 200).toLowerCase()]); if (u) { await freno('mai:' + u.id, 5, 3600); await correo(u.email, 'Elegí una contraseña nueva', 'Pediste cambiar tu contraseña. El link sirve por un día. Si no fuiste vos, no hagas nada.', 'Elegir contraseña', await link({ kind: 'reset', user: u.id, by: u.id, h: 24 })); } return { ok: 1 }; });
ruta('POST', '/yo/borrar', 'cuenta', async ({ s, b, res }) => { await freno('pas:' + s.uid, 10, 900); const u = await one('select pass from users where id=$1', [s.uid]); if (!await verPass(b.pass || '', u.pass)) mal(403, 'pass', 'Esa no es tu contraseña.'); if (s.boss) mal(409, 'dueno', 'La cuenta dueña del sitio no se borra desde acá.'); if (s.space && await one('select 1 from subs where space=$1 and mp<>$2 and st in ($3,$4)', [s.space, '', 'activa', 'pausada'])) mal(409, 'suscripcion', 'Primero cancelá la suscripción, así Mercado Pago no te sigue cobrando.'); await tx(async t => { await t('delete from spaces p where exists(select 1 from members m where m.space=p.id and m.user_id=$1) and not exists(select 1 from members m where m.space=p.id and m.user_id<>$1)', [s.uid]); await t('delete from users where id=$1', [s.uid]); }); res.setHeader('Set-Cookie', [galleta(SES(), '', 0), galleta('ramal_esp', '', 0, true)]); return { ok: 1 }; });
