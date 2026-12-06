// Saca los 6 estáticos al doble de resolución y los reduce a 1080x1350 con filtro fino (más nitidez).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const { execFileSync } = require('child_process');
const FONTS = process.argv[2], OUT = process.argv[3];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const html = fs.readFileSync(path.join(__dirname, 'estaticos-pro.html'), 'utf8').replaceAll('url(FONTS/', 'url(file://' + FONTS + '/');
  const tmp = path.join(OUT, '_est.html'); fs.writeFileSync(tmp, html);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 1400 }, deviceScaleFactor: 2 });
  await pg.goto('file://' + tmp); await pg.evaluate(() => document.fonts.ready);
  for (let i = 1; i <= 6; i++) { const big = path.join(OUT, `_big${i}.png`); await pg.locator('#a' + i).screenshot({ path: big });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', big, '-vf', 'scale=1080:1350:flags=lanczos,unsharp=3:3:0.4', '-q:v', '1', path.join(OUT, `PanelPro-estatico-${i}-PRO.jpg`)]); fs.rmSync(big); }
  fs.rmSync(tmp); await b.close(); console.log('listo');
})();
