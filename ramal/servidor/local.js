// Servidor común de Node: sirve para probar en tu compu o en cualquier hosting con Node (Render, Railway, un VPS).
import http from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const aca = dirname(fileURLToPath(import.meta.url)), env = join(aca, '.env');
if (existsSync(env)) for (const l of readFileSync(env, 'utf8').split('\n')) { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(l); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2'); }
const PORT = Number(process.env.PORT) || 3000; process.env.APP_URL ||= 'http://localhost:' + PORT; if (!process.env.DATABASE_URL) process.env.BASE_LOCAL ||= join(aca, '.datos');
const { default: api } = await import('./api/index.js'), pub = join(aca, 'public');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' }, ALIAS = { '/entrar': '/entrar.html', '/panel': '/panel.html', '/arrepentimiento': '/api/arrepentimiento', '/privacidad': '/api/privacidad', '/terminos': '/api/terminos' };
export const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); let p; try { p = decodeURIComponent(u.pathname); } catch { res.statusCode = 400; return res.end(); } if (ALIAS[p]) p = ALIAS[p];
  if (p === '/api' || p.startsWith('/api/')) { req.url = p + u.search; return api(req, res); }
  if (p === '/app') { res.writeHead(301, { Location: '/app/' }); return res.end(); }
  if (p.endsWith('/')) p += 'index.html'; const f = normalize(join(pub, p)); if (!f.startsWith(pub + sep) || !existsSync(f) || !statSync(f).isFile()) { res.statusCode = 404; return res.end('No encontrado'); }
  res.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream', 'Content-Length': statSync(f).size, 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Cache-Control': /^$/.test(f.replaceAll(sep, '/')) ? 'public, max-age=86400' : 'no-cache' }); if (req.method === 'HEAD') return res.end(); createReadStream(f).pipe(res);
});
server.requestTimeout = 0; server.listen(PORT, () => console.log('Ramal en ' + process.env.APP_URL));
if (!process.env.SIN_RELOJ) { const { dia } = await import('./lib/pagos.js'), { reanudar } = await import('./lib/fondo.js'); setInterval(() => reanudar().catch(() => {}), 60_000).unref(); const c = () => dia().then(o => o.vistas && console.log('reloj', o)).catch(e => console.error('reloj', e.code || e.name)); setTimeout(c, 60_000).unref(); setInterval(c, 6 * 36e5).unref(); }
