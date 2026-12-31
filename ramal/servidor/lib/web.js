// Ruteo, cuerpo, cookies, permisos y errores.
export class Mal extends Error { constructor(st, code, msg, extra) { super(msg || code); this.st = st; this.code = code; this.extra = extra; } }
export const mal = (st, code, msg, extra) => { throw new Mal(st, code, msg, extra); };
const R = [];
/* quien: 'todos' | 'cuenta' | 'lector' | 'editor' | 'admin' | 'jefe'. libre: no exige el encabezado propio (avisos de terceros y páginas) */
export const ruta = (m, p, quien, f, o = {}) => R.push({ m, rx: new RegExp('^' + p.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), quien, f, ...o });
export function buscar(m, path) { let otro = false; for (const r of R) { const x = r.rx.exec(path); if (!x) continue; if (r.m !== m) { otro = true; continue; } const p = {}; for (const k in x.groups || {}) p[k] = decodeURIComponent(x.groups[k]); return { r, p }; } return otro ? 405 : 404; }
/* algunos hostings leen el cuerpo antes que nosotros y lo dejan en req.body */
export async function crudo(req, max) { const L = []; let n = 0; if (req.readableEnded || req.complete && req.readableLength === 0 && Number(req.headers['content-length']) > 0) { let b; try { b = req.body; } catch { mal(400, 'json'); } if (b === undefined || b === null) return Buffer.alloc(0); const r = Buffer.isBuffer(b) ? b : Buffer.from(typeof b === 'string' ? b : /urlencoded/.test(req.headers['content-type'] || '') ? new URLSearchParams(b).toString() : JSON.stringify(b)); if (r.length > max) mal(413, 'muy_grande', 'Lo que mandaste pesa demasiado.'); return r; } for await (const c of req) { n += c.length; if (n > max) mal(413, 'muy_grande', 'Lo que mandaste pesa demasiado.'); L.push(c); } return Buffer.concat(L); }
export const cookies = req => Object.fromEntries(String(req.headers.cookie || '').split(/;\s*/).filter(Boolean).map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
export const base = () => { const u = (process.env.APP_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '')).replace(/\/+$/, ''); if (!u) mal(503, 'sin_url', 'Falta la variable APP_URL en el servidor.'); return u; };
const seguro = () => /^https:/.test(process.env.APP_URL || 'https:');
export const galleta = (n, v, s, js) => `${n}=${v}; Path=/; Max-Age=${s}; SameSite=Lax${js ? '' : '; HttpOnly'}${seguro() ? '; Secure' : ''}`;
export const SES = () => seguro() ? '__Host-ramal' : 'ramal';
export const ipDe = req => String(req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0]).trim() || (req.socket && req.socket.remoteAddress) || 'sin-ip';
export const str = (v, n = 200) => typeof v === 'string' ? v.trim().slice(0, n) : '';
export const json = (res, o, st = 200) => { if (res.writableEnded) return; res.statusCode = st; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); };
export const ir = (res, u) => { res.statusCode = 302; res.setHeader('Location', u); res.end(); };
export const pagina = (res, h, st = 200) => { res.statusCode = st; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"); res.end(h); };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
