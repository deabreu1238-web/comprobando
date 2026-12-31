// Única función del servidor: todo /api/* entra acá.
import { buscar, crudo, json, mal, Mal } from '../lib/web.js';
import { sesion, alcanza } from '../lib/cuentas.js';
import { cerrarError } from '../lib/registro.js';
import '../lib/fichas.js';
import '../lib/ia.js';
import '../lib/conexiones.js';
import '../lib/meta.js';
import '../lib/pagos.js';
import '../lib/fondo.js';
import '../lib/vigia.js';
import '../lib/dueno.js';
import '../lib/leer.js';
import '../lib/legales.js';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'same-origin');
  try {
    const u = new URL(req.url, 'http://x'), path = (u.searchParams.get('__p') || u.pathname).replace(/^\/api(?=\/|$)/, '').replace(/\/+$/, '') || '/', f = buscar(req.method, path); if (typeof f === 'number') mal(f, 'ruta');
    const { r, p } = f; let s = null;
    // el encabezado propio no se puede mandar desde otro sitio sin permiso: frena pedidos falsificados
    if (req.method !== 'GET' && !r.libre && req.headers['x-ramal'] !== '1') mal(403, 'origen');
    if (r.quien !== 'todos') {
      s = await sesion(req); if (!s) mal(401, 'session_expired', 'Se venció la sesión. Entrá de nuevo.');
      if (r.quien === 'jefe') { if (!s.boss) mal(403, 'permiso', 'Eso lo puede hacer solo el dueño del sitio.'); }
      else if (r.quien !== 'cuenta') { if (!s.space) mal(403, 'sin_espacio', 'Tu cuenta no tiene ningún espacio asignado.'); if (!s.active) mal(403, 'pausado', 'Este espacio está pausado. Hablá con quien te dio el acceso.'); const h = req.headers['x-espacio']; if (h && h !== s.space) mal(409, 'otro_espacio', 'Cambiaste de espacio en otra pestaña. Recargá.'); if (!alcanza(s.role, r.quien)) mal(403, 'permiso', 'Tu cuenta no tiene permiso para eso.'); if (r.quien !== 'lector' && !r.sinPlan && !s.acceso) mal(402, 'sin_plan', 'Tu acceso está vencido. Lo que hiciste sigue guardado: activá un plan para seguir trabajando.'); }
    }
    let raw = null, b = {}; if (req.method !== 'GET' && !r.stream) { raw = await crudo(req, r.max || 1_000_000); if (!r.bin && raw.length && !r.form) { try { b = JSON.parse(raw.toString('utf8')); } catch { mal(400, 'json'); } if (!b || typeof b !== 'object') b = {}; } else if (r.form) b = Object.fromEntries(new URLSearchParams(raw.toString('utf8'))); }
    const out = await r.f({ req, res, s, b, raw, p, qs: u.searchParams }); if (out !== undefined && !res.writableEnded && !res.headersSent) json(res, out);
  } catch (e) {
    if (res.headersSent) { if (!res.writableEnded) res.end(); return; }
    if (e instanceof Mal) return json(res, { error: e.code, msg: e.message !== e.code ? e.message : undefined, ...e.extra }, e.st);
    if (e && (e.code === 'sin_base' || e.code === 'sin_secreto')) return json(res, { error: e.code, msg: 'Al servidor le falta configuración: ' + e.message }, 503);
    cerrarError(e); return json(res, { error: 'interno', msg: 'Algo falló en el servidor. Probá de nuevo.' }, 500);
  }
}
