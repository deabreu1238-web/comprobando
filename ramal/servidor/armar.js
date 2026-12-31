// Arma la carpeta pública: copia Ramal tal cual, le suma el puente y las pantallas del sitio. También comparte con el servidor el buscador del método.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const aca = dirname(fileURLToPath(import.meta.url)), src = join(aca, '..'), pub = join(aca, 'public');
if (!existsSync(join(src, 'js/buscar.js'))) { console.error('No encuentro Ramal en ' + src + '. El proyecto tiene que incluir la carpeta de arriba.'); process.exit(1); }
writeFileSync(join(aca, 'lib/nucleo.js'), `// Generado por armar.js a partir de js/buscar.js. No editar a mano.\n${readFileSync(join(src, 'js/buscar.js'), 'utf8')}\nexport default buscarMetodo;\n`);
if (process.argv.includes('--nucleo')) process.exit(0);
rmSync(pub, { recursive: true, force: true }); mkdirSync(join(pub, 'app/js'), { recursive: true }); cpSync(join(src, 'app.css'), join(pub, 'app/app.css')); cpSync(join(src, 'js'), join(pub, 'app/js'), { recursive: true }); cpSync(join(src, 'img'), join(pub, 'app/img'), { recursive: true }); cpSync(join(aca, 'web'), pub, { recursive: true });
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' blob: data:; frame-src 'self' blob: data: https://www.youtube-nocookie.com https://player.vimeo.com; object-src 'none'; base-uri 'none'; form-action 'self'";
let h = readFileSync(join(src, 'index.html'), 'utf8'); h = h.replace(/<meta name="claude:[^>]*>\s*/g, '').replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${CSP}">\n<meta name="robots" content="noindex">`).replace('<link rel="stylesheet" href="app.css">', '<link rel="stylesheet" href="app.css">\n<link rel="stylesheet" href="../sitio.css">').replace('<script src="js/base.js"></script>', '<script src="../puente.js"></script>\n<script src="js/base.js"></script>').replace('<script src="js/acciones.js"></script>', '<script src="js/acciones.js"></script>\n<script src="../sitio.js"></script>');
if (!h.includes('puente.js') || !h.includes('sitio.js') || !h.includes('Content-Security')) throw Error('No pude sumar el puente a index.html'); writeFileSync(join(pub, 'app/index.html'), h);
/* tu marca, si le cambiás el nombre: solo toca la palabra "Ramal" con mayúscula */
const M = (process.env.BRAND_NAME || '').replace(/["'`\\<>${}&]/g, '').trim().slice(0, 40); if (M && M !== 'Ramal') for (const d of ['', 'app', 'app/js']) for (const f of readdirSync(join(pub, d))) if (/\.(html|js)$/.test(f)) { const p = join(pub, d, f), t = readFileSync(p, 'utf8'); if (t.includes('Ramal')) writeFileSync(p, t.replaceAll('Ramal', M)); }
console.log('Listo: carpeta public armada.');
