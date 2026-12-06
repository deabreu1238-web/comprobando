// Versión alta calidad: 60 cuadros por segundo, desenfoque de movimiento (3 submuestras por cuadro),
// brillo suave, grano de película y exportación compatible con Meta.
// Uso: node render.js <carpeta de fuentes fontsource> <carpeta de salida> [segundos de muestra separados por coma]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const FONTS = process.argv[2], OUT = process.argv[3], SAMPLES = process.argv[4];
const files = {
  'inter-500': 'fontsource-inter-5.1.1/package/files/inter-latin-500-normal.woff2',
  'inter-600': 'fontsource-inter-5.1.1/package/files/inter-latin-600-normal.woff2',
  'inter-700': 'fontsource-inter-5.1.1/package/files/inter-latin-700-normal.woff2',
  'tight-600': 'fontsource-inter-tight-5.1.1/package/files/inter-tight-latin-600-normal.woff2',
  'tight-700': 'fontsource-inter-tight-5.1.1/package/files/inter-tight-latin-700-normal.woff2',
  'tight-800': 'fontsource-inter-tight-5.1.1/package/files/inter-tight-latin-800-normal.woff2',
  'tight-900': 'fontsource-inter-tight-5.1.1/package/files/inter-tight-latin-900-normal.woff2',
  'pop-700': 'fontsource-poppins-5.1.0/package/files/poppins-latin-700-normal.woff2',
  'pop-800': 'fontsource-poppins-5.1.0/package/files/poppins-latin-800-normal.woff2',
  'pop-900': 'fontsource-poppins-5.1.0/package/files/poppins-latin-900-normal.woff2',
  'arch-800': 'fontsource-archivo-5.1.0/package/files/archivo-latin-800-normal.woff2',
  'arch-900': 'fontsource-archivo-5.1.0/package/files/archivo-latin-900-normal.woff2',
  'fig-600': 'fontsource-figtree-5.1.0/package/files/figtree-latin-600-normal.woff2',
  'fig-700': 'fontsource-figtree-5.1.0/package/files/figtree-latin-700-normal.woff2',
  'fig-800': 'fontsource-figtree-5.1.0/package/files/figtree-latin-800-normal.woff2',
  'geist-400': 'fontsource-geist-5.1.0/package/files/geist-latin-400-normal.woff2',
  'geist-500': 'fontsource-geist-5.1.0/package/files/geist-latin-500-normal.woff2',
  'geist-600': 'fontsource-geist-5.1.0/package/files/geist-latin-600-normal.woff2',
  'geist-700': 'fontsource-geist-5.1.0/package/files/geist-latin-700-normal.woff2',
};
const face = (fam, w, k) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(https://fonts.local/${k}.woff2) format('woff2')}`;
const css = [500, 600, 700].map(w => face('Inter', w, 'inter-' + w)).concat([600, 700, 800, 900].map(w => face('Inter Tight', w, 'tight-' + w))).concat([400, 500, 600, 700].map(w => face('Geist', w, 'geist-' + w))).concat([700, 800, 900].map(w => face('Poppins', w, 'pop-' + w))).concat([800, 900].map(w => face('Archivo', w, 'arch-' + w))).concat([600, 700, 800].map(w => face('Figtree', w, 'fig-' + w))).join('\n');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 540, height: 960 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('https://fonts.local/**', r => { const k = r.request().url().split('/').pop().replace('.woff2', ''); r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(path.join(FONTS, files[k])) }); });
  await pg.setContent(`<style>${css}</style><canvas id="c" width="1080" height="1920"></canvas>`);
  if (process.env.CUTS) await pg.evaluate((c) => { window.CUTS = JSON.parse(c); }, process.env.CUTS);
  await pg.addScriptTag({ path: path.join(__dirname, 'premium.js') });
  await pg.addScriptTag({ path: path.join(__dirname, process.env.ANIM_FILE || 'anim.js') });
  if (process.env.IMG) { const b64 = fs.readFileSync(process.env.IMG).toString('base64'); await pg.evaluate(async (src) => { const im = new Image(); im.src = src; await im.decode(); window.IMG = im; }, 'data:image/jpeg;base64,' + b64); }
  await pg.evaluate(() => { const c = document.getElementById('c'); c.width = window.ANIM.W || 1080; c.height = window.ANIM.H || 1920; });
  await pg.evaluate(async () => { await Promise.all(['900 100px "Inter Tight"', '800 100px "Inter Tight"', '700 100px "Inter Tight"', '600 50px Inter', '700 50px Inter', '500 50px Inter', '700 50px Geist', '600 50px Geist', '500 50px Geist', '400 50px Geist', '800 50px Poppins', '700 50px Poppins', '900 50px Poppins', '900 50px Archivo', '800 50px Archivo', '700 50px Figtree', '800 50px Figtree', '600 50px Figtree'].map(f => document.fonts.load(f))); });
  // Cara en movimiento: si FACES apunta a una carpeta de cuadros (00001.jpg...), cada cuadro usa el de ese instante del video original.
  if (process.env.FACES) await pg.route('https://faces.local/**', r => { const f = path.join(process.env.FACES, r.request().url().split('/').pop()); fs.existsSync(f) ? r.fulfill({ contentType: 'image/jpeg', headers: { 'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(f) }) : r.fulfill({ status: 404 }); });
  const NF = process.env.FACES ? fs.readdirSync(process.env.FACES).length : 0;
  const grab = async (t) => pg.evaluate(async ([t, NF]) => {
    if (NF && window.ANIM.faceAt) { const s = window.ANIM.src ? window.ANIM.src(t) : t; if (window.ANIM.faceAt(s)) { const i = Math.max(1, Math.min(NF, Math.round(s * 30) + 1)); const im = new Image(); im.crossOrigin = 'anonymous'; im.src = 'https://faces.local/' + String(i).padStart(5, '0') + '.jpg'; await im.decode(); window.IMG = im; } }
    const c = document.getElementById('c'), x = c.getContext('2d');
    if (!window.ACC) { window.ACC = document.createElement('canvas'); window.ACC.width = c.width; window.ACC.height = c.height; }
    const a = window.ACC.getContext('2d'), SUB = 3, SH = 0.5 / 60;
    for (let j = 0; j < SUB; j++) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; window.ANIM.draw(x, Math.min(window.ANIM.DUR - 0.001, t + SH * j / SUB)); a.globalAlpha = 1 / (j + 1); a.drawImage(c, 0, 0); }
    a.globalAlpha = 1; return window.ACC.toDataURL('image/jpeg', 0.95); }, [t, NF]);
  if (SAMPLES) {
    for (const s of SAMPLES.split(',')) { const d = await grab(+s); fs.writeFileSync(path.join(OUT, 'muestra-' + s + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); }
  } else {
    const DURS = await pg.evaluate(() => window.ANIM.DUR), FPS = 60, N = Math.round(DURS * FPS), fd = path.join(OUT, 'frames'); fs.mkdirSync(fd, { recursive: true });
    for (let i = 0; i < N; i++) { const d = await grab(i / FPS); fs.writeFileSync(path.join(fd, String(i).padStart(4, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); }
    const VF = "format=gbrp,split[a][b];[b]gblur=sigma=28,curves=all='0/0 0.55/0.1 1/1'[g];[a][g]blend=all_mode=screen:all_opacity=0.22,format=yuv420p,noise=c0s=6:c0f=t+u";
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(fd, '%04d.jpg'), '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-shortest', '-vf', VF, '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level:v', '4.2', '-crf', '17', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-map_metadata', '-1', '-movflags', '+faststart', path.join(OUT, process.env.OUT_NAME || 'anuncio.mp4')]);
    fs.rmSync(fd, { recursive: true, force: true });
  }
  console.log('listo', errs.length ? 'errores: ' + JSON.stringify(errs) : 'sin errores'); await b.close();
})();
