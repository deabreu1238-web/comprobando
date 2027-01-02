// Arma la carpeta pública: copia la Fábrica tal cual y le suma el puente. También saca de js/escala.js la cuenta de decisiones que usa la tarea diaria.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const aca = dirname(fileURLToPath(import.meta.url)), src = join(aca, '..'), pub = join(aca, 'public');
if (!existsSync(join(src, 'js/escala.js'))) { console.error('No encuentro la Fábrica en ' + src + '. El proyecto tiene que incluir la carpeta de arriba.'); process.exit(1); }
const E = readFileSync(join(src, 'js/escala.js'), 'utf8'), corte = (a, b) => { const i = E.indexOf(a), j = E.indexOf(b, i); if (i < 0 || j < 0) throw Error('No encuentro el tramo de cuentas en js/escala.js: ' + a); return E.slice(i, j); };
const num = /^const num = .*$/m.exec(readFileSync(join(src, 'js/ui.js'), 'utf8'))[0];
const nuc = `// Generado por armar.js a partir de js/escala.js. No editar a mano.\nexport default function nucleo(client) {\nconst project = {}, projects = [], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pl = (n, w, p) => n + ' ' + (n === 1 ? w : (p || w + 's'));\n${num}\n${corte('const DNA0', '/* ---------- registro de anuncios')}\nreturn { judge, decide, limits, unit, fatigue, deRed };\n}\n`;
writeFileSync(join(aca, 'lib/nucleo.js'), nuc);
if (process.argv.includes('--nucleo')) process.exit(0);
rmSync(pub, { recursive: true, force: true }); mkdirSync(join(pub, 'app'), { recursive: true });
for (const f of ['app.css', 'js', 'lib', 'modelo', 'ort', 'anim']) cpSync(join(src, f), join(pub, 'app', f), { recursive: true });
cpSync(join(aca, 'web'), pub, { recursive: true });
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' blob: data:; connect-src 'self' blob: data:; frame-src 'self' blob: data:; object-src 'none'; base-uri 'none'; form-action 'self'";
let h = readFileSync(join(src, 'index.html'), 'utf8'); const n = h.length; h = h.replace(/<meta name="claude:[^>]*>\s*/g, '').replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${CSP}">\n<meta name="robots" content="noindex">`).replace('<script src="lib/mediabunny.js">', '<script src="../puente.js"></script>\n<script src="lib/mediabunny.js">');
if (h.length === n || !h.includes('puente.js')) throw Error('No pude sumar el puente a index.html'); writeFileSync(join(pub, 'app/index.html'), h);
console.log('Listo: carpeta public armada.');
