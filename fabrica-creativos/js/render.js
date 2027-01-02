/* Línea de tiempo, dibujo, vista previa y exportación */
const PAD0 = .07, PAD1 = .11;
// aplica el estilo propio de una versión mientras dura fn (siempre sincrónica)
const use = (st, fn) => { if (!st || !Object.keys(st).length) return fn(); const o = STY; STY = { ...STY, ...st }; try { return fn(); } finally { STY = o; } };
function ranges(c) {
  const s = srcOf(c.srcId); if (!s) return []; const fix = R => { if (R.length) { const f = R[0], l = R[R.length - 1]; f.a = clamp(f.a - (c.pa || 0), 0, f.b - .1); l.b = clamp(l.b + (c.pb || 0), l.a + .1, s.dur); } return R; };
  if (!c.ws || !s.words) return fix([{ a: c.io[0], b: Math.min(c.io[1], s.dur), w: [] }]);
  const R = [], W = s.words; for (const i of c.ws) { const w = W[i]; if (!w) continue; const l = R[R.length - 1], p = l && l.w[l.w.length - 1]; if (l && i === p + 1 && w.s - W[p].e < (STY.cuts ? STY.gap || .32 : 1e9)) { l.w.push(i); l.b = w.e; } else R.push({ a: w.s, b: w.e, w: [i] }); }
  const p0 = STY.gap ? .04 : PAD0, p1 = STY.gap ? .06 : PAD1; R.forEach(r => { const i = r.w[0], j = r.w[r.w.length - 1], p = W[i - 1], n = W[j + 1]; r.a = Math.max(0, p ? Math.max(r.a - p0, (p.e + r.a) / 2) : r.a - p0); r.b = Math.min(s.dur, n ? Math.min(r.b + p1, (n.s + r.b) / 2) : r.b + p1); });
  return fix(R);
}
const dur = c => ranges(c).reduce((t, r) => t + r.b - r.a, 0);

/* ---------- anuncios ---------- */
const variants = c => { const t = lines(c.texts).slice(0, 8); return c.role === 'g' && t.length > 1 ? t.map((x, i) => ({ clip: c, v: i, text: x, label: labelOf(c) + 'abcdefgh'[i] })) : [{ clip: c, v: 0, text: t[0] || '', label: labelOf(c) }]; };
const adOf = (parts, rec) => ({ key: parts.map(p => p.clip.id + ':' + p.v).join('|'), label: parts.map(p => p.label).join('-'), parts, rec: rec || null });
function varAd(x, pick) { if ([x.g, x.c, x.k].some(i => i && !clipOf(i))) return null; const ps = [pick(x.g, x.v), pick(x.c), pick(x.k)].filter(Boolean); if (!ps.length) return null; if (x.text) ps[0] = { ...ps[0], text: x.text }; const a = adOf(ps); return { ...a, key: 'V:' + x.id, label: a.label + '-V' + x.no, vr: x, st: x.st }; }
function ads() {
  const pick = (id, v) => { const c = id && clipOf(id); if (!c) return null; const l = variants(c); return l[Math.min(v || 0, l.length - 1)]; };
  const out = [], seen = new Set(), add = a => { if (a.parts.length && !seen.has(a.key) && out.length < 400) { seen.add(a.key); out.push(a); } };
  for (const r of project.recs) { const ps = [pick(r.g, r.v), pick(r.c), pick(r.k)].filter(Boolean); if (ps.length && pick(r.g)) add(adOf(ps, r)); }
  for (const x of project.vars || []) { const a = varAd(x, pick); if (a) add(a); }
  for (const x of project.extra || []) { const ks = [...'gck'].filter(r => x[r]), ps = ks.map(r => pick(x[r], r === 'g' ? x.v : 0)); if (ps.length && ps.every(Boolean)) add(adOf(ps)); }
  const L = ['g', 'c', 'k'].map(r => byRole(r).flatMap(variants)).filter(l => l.length); let acc = L.length ? [[]] : []; for (const l of L) acc = acc.flatMap(a => l.map(v => [...a, v])).slice(0, 400);
  acc.sort((a, b) => (b[0].clip.score || 0) - (a[0].clip.score || 0)).forEach(p => add(adOf(p))); return out;
}
const adDur = a => use(a.st, () => a.parts.reduce((t, p) => t + dur(p.clip), 0) + (STY.end ? 2 : 0));
const timeline = ad => { const T = use(ad.st, () => timeline_(ad)); T.st = ad.st; return T; };
function timeline_(ad) {
  const segs = [], parts = [], caps = [], over = [], cards = []; let t = 0, n = 0; const keys = new Set((project.strat ? project.strat.claves : []).flatMap(k => k.split(/\s+/)).map(norm).filter(k => k.length > 2));
  for (const p of ad.parts) { const c = p.clip, s = srcOf(c.srcId), t0 = t, W = [], at = {}; if (!s) continue;
    let q = null; for (const r of ranges(c)) { const near = STY.gap && q && r.a >= q.b - .01 && r.a - q.b < .3; if (!near) n++; const G = { clip: c, src: s, a: r.a, b: r.b, t0: t, n, face: faceIn(s, r.a, r.b), z: near ? q.z : { a: t } }; G.z.b = t + r.b - r.a; segs.push(G); q = G; for (const i of r.w) { const w = s.words[i], x = t + clamp(w.s, r.a, r.b) - r.a, y = t + clamp(w.e, r.a, r.b) - r.a; at[i] = [x, y]; if (w.t) W.push({ t: w.t, a: x, b: y, key: w.k || keys.has(norm(w.t)) }); } t += r.b - r.a; }
    const one = STY.cap === 'palabra'; let pg = []; const flush = () => { if (pg.length) caps.push({ a: pg[0].a, b: pg[pg.length - 1].b, ws: pg }); pg = []; };
    W.forEach((w, i) => { pg.push(w); const nx = W[i + 1], len = pg.reduce((q, x) => q + x.t.length + 1, 0); if (one || !nx || /[.!?…]$/.test(w.t) || /[,;:]$/.test(w.t) && pg.length > 1 || pg.length >= 4 || len + nx.t.length > 19 || nx.a - w.b > .5) flush(); }); flush();
    for (const b of c.broll || []) { const bs = srcOf(b.srcId), ks = (c.ws || []).filter(i => i >= b.w0 && i <= b.w1 && at[i]); if (bs && ks.length) over.push({ src: bs, a: Math.max(t0, at[ks[0]][0] - .05), b: Math.min(t, at[ks[ks.length - 1]][1] + .1), from: b.from || 0 }); }
    for (const b of c.cards || []) { const ks = (c.ws || []).filter(i => i >= b.w0 && i <= b.w1 && at[i]); if (!ks.length) continue; const a = Math.max(t0, at[ks[0]][0] - .05); cards.push({ ...b, a, b: Math.min(t, Math.max(at[ks[ks.length - 1]][1] + .25, a + 1.7)) }); }
    parts.push({ role: c.role, clip: c, text: p.text, label: p.label, a: t0, b: t }); }
  caps.forEach((c, i) => { const n = caps[i + 1]; c.end = n && n.a - c.b < .35 ? n.a : c.b + .18; });
  cards.sort((a, b) => a.a - b.a).forEach((c, i) => { const x = cards[i + 1]; if (x && c.b > x.a) c.b = x.a; }); const body = t; if (STY.end && t) t += 2; return { segs, parts, caps, over, cards, body, total: t };
}

/* ---------- dibujo ---------- */
let logoImg = null, logoFor = null;
async function loadLogo() { if (logoFor === client.logo) return; logoFor = client.logo; logoImg = null; if (!client.logo) return; const i = new Image(); i.src = URL.createObjectURL(client.logo); try { await i.decode(); logoImg = i; } catch {} }
const FONTS = { 'Inter Tight': 900, Montserrat: 900, Poppins: 800, Anton: 400, 'Archivo Black': 400, Geist: 800 };
const fontOf = px => FONTS[STY.font] + ' ' + px + 'px "' + STY.font + '",Geist,sans-serif';
const loadFont = (st = cur && cur.T && cur.T.st) => Promise.all([STY.font, st && st.font].filter(Boolean).map(f => document.fonts.load(`${FONTS[f]} 40px "${f}",Geist`, 'Áñ¿')).concat(fxReady(st))).catch(() => {});
const ease = x => 1 - (1 - clamp(x, 0, 1)) ** 3;
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
/* dw = { el, w, h, draw?(ctx,sx,sy,sw,sh,dx,dy,dw,dh) } */
function put(x, d, sx, sy, sw, sh, dx, dy, dw, dh) { if (d.draw) d.draw(x, sx, sy, sw, sh, dx, dy, dw, dh); else x.drawImage(d.el, sx, sy, sw, sh, dx, dy, dw, dh); }
function cover(x, W, H, d, z, cx, cy, ay) { const s = Math.max(W / d.w, H / d.h) * z, sw = W / s, sh = H / s; put(x, d, clamp(cx * d.w - sw / 2, 0, d.w - sw), clamp(cy * d.h - sh * ay, 0, d.h - sh), sw, sh, 0, 0, W, H); }
function drawSeg(x, W, H, d, g, t) {
  const q = clamp((t - g.z.a) / (g.z.b - g.z.a), 0, 1), f = STY.face ? g.face : null, far = Math.abs(Math.log((d.w / d.h) / (W / H))) > .12;
  let z = 1; if (STY.zoom === 'dinamico') z = (g.n % 2 ? 1.14 : 1) * (1 + .035 * q); else if (STY.zoom === 'suave') z = 1 + .05 * q; if (f && f.h > .42) z = Math.min(z, 1.05);
  if ((g.clip.fit || STY.fit) === 'blur' && far) { x.save(); if ('filter' in x) x.filter = 'blur(' + Math.round(W * .035) + 'px) brightness(.5)'; cover(x, W, H, d, 1.15, .5, .5, .5); x.restore(); const s = Math.min(W / d.w, H / d.h), w = d.w * s, h = d.h * s; put(x, d, 0, 0, d.w, d.h, (W - w) / 2, (H - h) / 2, w, h); return; }
  cover(x, W, H, d, z, f ? f.x : .5, f ? f.y : .5, f ? .4 : .5);
}
function wrap(x, text, max) { const o = []; let c = ''; for (const w of text.split(/\s+/)) { const t = c ? c + ' ' + w : w; if (c && x.measureText(t).width > max) { o.push(c); c = w; } else c = t; } if (c) o.push(c); return o; }
const inkOn = hex => { const n = parseInt(hex.slice(1), 16), l = .299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255); return l > 150 ? '#0b0b0c' : '#fff'; };
function drawTitle(x, W, H, text, age, pos = STY.tpos) {
  const fs = Math.round(Math.min(W, H * 1.1) * STY.tsize / 100), lh = fs * 1.26, tall = H / W > 1.5; x.font = fontOf(fs); x.textAlign = 'center'; x.textBaseline = 'middle'; const L = wrap(x, text, W * .82), h = L.length * lh;
  let y = pos === 'top' ? H * (tall ? .155 : .08) : pos === 'center' ? H * .42 - h / 2 : Math.min(H * (tall ? .63 : .92), STY.cap === 'sin' ? H : H * STY.capY / 100 - Math.min(W, H) * STY.capS / 100 * 1.25) - h; const k = ease(age / .28); x.save(); x.translate(W / 2, y + h / 2); x.scale(.86 + .14 * k, .86 + .14 * k); x.globalAlpha = clamp(age / .12, 0, 1); x.translate(-W / 2, -(y + h / 2));
  L.forEach((l, i) => { const Y = y + i * lh + lh / 2, w = x.measureText(l).width, p = fs * .36; if (STY.tsty === 'borde') { x.lineJoin = 'round'; x.lineWidth = fs * .22; x.strokeStyle = '#000'; x.strokeText(l, W / 2, Y); x.fillStyle = '#fff'; } else { x.fillStyle = STY.tsty === 'marca' ? STY.color : '#fff'; rr(x, W / 2 - w / 2 - p, Y - lh / 2 - .5, w + p * 2, lh + 1, fs * .2); x.fill(); x.fillStyle = STY.tsty === 'marca' ? inkOn(STY.color) : '#0b0b0c'; } x.fillText(l, W / 2, Y + fs * .05); }); x.restore();
}
function drawCap(x, W, H, c, t) {
  const big = STY.cap === 'palabra' ? 1.5 : 1, up = STY.mayus || STY.cap === 'palabra'; let fs = Math.round(Math.min(W, H * 1.1) * STY.capS / 100 * big); const T = c.ws.map(w => { let s = w.t.replace(/[.,;:]+$/, ''); return up ? s.toUpperCase() : s; });
  x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineJoin = 'round'; x.font = fontOf(fs); const widest = Math.max(...T.map(s => x.measureText(s).width)); if (widest > W * .86) { fs *= W * .86 / widest; x.font = fontOf(fs); }
  const sp = fs * .32, lh = fs * 1.24, L = [[]]; let w = 0; T.forEach((s, i) => { const m = x.measureText(s).width; if (w && w + m > W * .84) { L.push([]); w = 0; } L[L.length - 1].push({ s, m, w: c.ws[i] }); w += m + sp; });
  const Y0 = H * STY.capY / 100 - L.length * lh / 2, k = ease((t - c.a) / .13); x.save(); x.translate(W / 2, H * STY.capY / 100); x.scale(.9 + .1 * k, .9 + .1 * k); x.translate(-W / 2, -H * STY.capY / 100);
  L.forEach((l, r) => { let X = (W - l.reduce((q, i) => q + i.m, 0) - sp * (l.length - 1)) / 2; const Y = Y0 + r * lh + lh / 2; const X0 = X; for (const pass of [0, 1]) { X = X0; for (const i of l) { const nx = c.ws[c.ws.indexOf(i.w) + 1], on = t >= i.w.a - .02 && t < (nx ? nx.a - .02 : 1e9), st = STY.cap; let col = '#fff';
    if (!pass) { if (st === 'resaltado' && on) { x.fillStyle = STY.color; rr(x, X - fs * .13, Y - lh * .47, i.m + fs * .26, lh * .94, fs * .18); x.fill(); } } else if (st === 'resaltado' && on) { x.fillStyle = inkOn(STY.color); x.fillText(i.s, X, Y + fs * .05); } else { if (st === 'color' && on || i.w.key && st !== 'clasico') col = lift(STY.color); x.lineWidth = fs * .2; x.strokeStyle = '#000'; x.strokeText(i.s, X, Y + fs * .05); x.fillStyle = col; x.fillText(i.s, X, Y + fs * .05); } X += i.m + sp; } } }); x.restore();
}
const lift = hex => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], l = .299 * c[0] + .587 * c[1] + .114 * c[2]; return l > 110 ? hex : 'rgb(' + c.map(v => Math.round(v + (255 - v) * .45)).join() + ')'; };
const compose = (x, W, H, T, t, get) => use(T.st, () => compose_(x, W, H, T, t, get));
function compose_(x, W, H, T, t, get) {
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H); const inEnd = STY.end && t >= T.body, g = T.segs.find(g => t < g.t0 + g.b - g.a) || T.segs[T.segs.length - 1]; if (!g) return;
  const o = !inEnd && T.over.find(o => t >= o.a && t < o.b), d = get(o || g, t);
  if (d && d.w) { if (o) { const z = 1 + .06 * (t - o.a) / (o.b - o.a); cover(x, W, H, d, z, .5, .5, .5); } else drawSeg(x, W, H, d, g, Math.min(t, T.body - .001)); }
  const p = T.parts.find(p => t < p.b) || T.parts[T.parts.length - 1], hid = !o && !inEnd && d && d.w && (STY.bg !== 'real' || STY.behind) && drawFx(x, W, H, T, t, g, p, !T.cards.some(k => t >= k.a && t < k.b));
  if (inEnd) { const a = t - T.body, k = ease(a / .3); x.globalAlpha = k * .9; x.fillStyle = STY.color; x.fillRect(0, 0, W, H); x.globalAlpha = k; const ink = inkOn(STY.color); let y = H * .42; if (logoImg) { const w = W * .42, h = Math.min(H * .2, w * logoImg.naturalHeight / logoImg.naturalWidth), ww = h * logoImg.naturalWidth / logoImg.naturalHeight; x.drawImage(logoImg, (W - ww) / 2, y - h - W * .04, ww, h); } const fs = Math.round(Math.min(W, H) * .085); x.font = fontOf(fs); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink; wrap(x, STY.endText || client.brief.cta || p.text || client.name, W * .8).forEach((l, i) => x.fillText(l, W / 2, y + W * .05 + i * fs * 1.2)); x.globalAlpha = 1; }
  else { const tx = T.over.some(o => o.src.an && o.src.an.tx && t >= o.a && t < o.b); /* una animación con textos propios va sola, sin subtítulo encima */ if (STY.cap !== 'sin' && !tx) { const c = T.caps.find(c => t >= c.a - .02 && t < c.end); if (c) drawCap(x, W, H, c, t); } const k = T.cards.find(k => t >= k.a && t < k.b); if (k) drawCard(x, W, H, k, t); else if (p && p.text && !hid && !tx) drawTitle(x, W, H, p.text, p.a === 0 ? t + .3 : t - p.a, T.st && T.st.tpos || p.clip.tpos || STY.tpos); }
  if (STY.bar && T.total) { const h = Math.max(5, H * .006); x.fillStyle = '#ffffff38'; x.fillRect(0, 0, W, h); x.fillStyle = STY.color; x.fillRect(0, 0, W * clamp(t / T.total, 0, 1), h); }
  if (logoImg && !inEnd) { const w = W * .16, h = w * logoImg.naturalHeight / logoImg.naturalWidth, m = W * .045; x.globalAlpha = .92; x.drawImage(logoImg, STY.lpos.includes('r') ? W - w - m : m, STY.lpos.includes('t') ? m + H * .01 : H - h - m - (H / W > 1.5 ? H * .2 : 0), w, h); x.globalAlpha = 1; }
}

/* ---------- pósters: el anuncio compuesto de verdad, en segundo plano ---------- */
const poC = new Map(); let poN = 0; const poKey = a => STY.fmt + adSig(a), poSrc = a => poC.get(poKey(a)) || a.parts[0].clip.thumb || '';
async function fillPosters(root, list) {
  root._po = list; const my = ++poN; await wait(60); await loadLogo(); const imgs = [...root.querySelectorAll('[data-po]')];
  for (const im of imgs) { const a = list[im.dataset.po], k = a && poKey(a); if (!a || poC.has(k)) continue; if (my !== poN || playing || exporting) return; if (a.parts.some(p => !rt.has(p.clip.srcId))) continue;
    await loadFont(a.st); const T = timeline(a); let c = null; try { c = await frameOf(T, Math.min(.9, T.body * .5), 360); } catch {} if (!c) continue; if (poC.size > 300) poC.delete(poC.keys().next().value); poC.set(k, c.toDataURL('image/jpeg', .82)); if (im.isConnected) im.src = poC.get(k); }
}
/* pasar el mouse por un anuncio lo recorre: doce cuadros, se dibujan a pedido y quedan guardados */
const skC = new Map(), SKN = 12; let skW = null, skOn = false;
async function skim() {
  if (skOn) return; skOn = true;
  try { while (skW) { const { im, a, i } = skW, k = poKey(a) + '|' + i; let u = skC.get(k);
    if (!u) { if (playing || exporting) break; const T = timeline(a); await loadFont(a.st); const c = await frameOf(T, Math.min(T.body - .05, (i + .5) / SKN * T.body), 360); if (!c) break; u = c.toDataURL('image/jpeg', .8); if (skC.size > 240) skC.delete(skC.keys().next().value); skC.set(k, u); }
    if (skW && skW.im === im) { im.src = u; if (skW.i === i) break; } else if (!skW) break; } } catch {} finally { skOn = false; }
}
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || playing || exporting) return; const im = e.target.closest && e.target.closest('img[data-po]'); if (skW && skW.im !== im) skOff(); if (!im) return;
  const root = im.closest('#home,#strat,#grid'), a = root && root._po && root._po[im.dataset.po]; if (!a || a.parts.some(p => !rt.has(p.clip.srcId))) return;
  const b = im.getBoundingClientRect(), f = clamp((e.clientX - b.left) / b.width, 0, .999); im.parentNode.style.setProperty('--sk', f); im.parentNode.classList.add('sk'); const i = Math.floor(f * SKN); if (!skW || skW.im !== im || skW.i !== i) { skW = { im, a, i }; skim(); }
});
const skOff = () => { if (!skW) return; const { im, a } = skW; skW = null; im.parentNode.classList.remove('sk'); if (im.isConnected) im.src = poSrc(a); };
document.addEventListener('pointerleave', skOff);

/* tira de película de la línea de tiempo */
const filmC = new Map(); let filmN = 0;
async function film() {
  const my = ++filmN, c = $('#film'), T = cur && cur.T, w = c.clientWidth, h = c.clientHeight; if (!w || !T || !T.segs.length) { c.width = 1; return; } const q = Math.min(2, devicePixelRatio || 1); c.width = w * q; c.height = h * q; const x = c.getContext('2d'), tw = h * .7, todo = [];
  const draw = (k, X) => x.drawImage(filmC.get(k), X * q, 0, tw * q, h * q);
  for (let X = 0; X < w; X += tw) { const t = Math.min((X + tw / 2) / w * T.total, T.body - .01), o = T.over.find(o => t >= o.a && t < o.b), g = o || T.segs.find(g => t < g.t0 + g.b - g.a) || T.segs[T.segs.length - 1], s = g.src, at = Math.round((o ? (o.from + t - o.a) % Math.max(.1, s.dur) : g.a + t - g.t0) * 2) / 2, k = s.id + '|' + (s.img ? 0 : at) + (g.face ? 'f' : ''); if (filmC.has(k)) draw(k, X); else todo.push([k, X, s, at, g.face]); }
  for (const [k, X, s, at, f] of todo) { if (my !== filmN || playing || exporting) return; if (!filmC.has(k)) { if (!rt.has(s.id)) continue; const m = document.createElement('canvas'); m.width = 84; m.height = 120; const d = d => { if (d) cover(m.getContext('2d'), 84, 120, d, 1, f ? f.x : .5, f ? f.y : .5, f ? .4 : .5); }; if (s.img) d(di(s)); else await withEye(s, async v => { await seekTo(v, clamp(at, 0, s.dur - .05)); d(dv(v)); }); if (filmC.size > 800) filmC.delete(filmC.keys().next().value); filmC.set(k, m); if (my !== filmN) return; } draw(k, X); }
}

/* ---------- vista previa ---------- */
const cv = $('#cv'), cx = cv.getContext('2d'); let playing = false, runId = 0, cur = null, head = 0, slots = null, musicEl = null, musicFor = null;
const elOf = (src, k) => { const r = rt.get(src.id); if (!r) return null; r.els ||= []; return r.els[k] ||= mkVideo(r.url); };
const dv = v => v && v.videoWidth ? { el: v, w: v.videoWidth, h: v.videoHeight } : null;
const di = s => { const r = rt.get(s.id); return r && r.img && r.img.naturalWidth ? { el: r.img, w: s.w, h: s.h } : null; };
const pv = () => { const [W, H] = FMT[STY.fmt]; return [W * .6 | 0, H * .6 | 0]; };
function sizeCv() { const [W, H] = pv(); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } $('#safe').hidden = !(STY.safe && STY.fmt === '9x16'); }
function stop() { runId++; playing = false; rt.forEach(r => (r.els || []).forEach(v => v && v.pause())); if (musicEl) musicEl.pause(); paintPlay(); }
let stillN = 0;
async function still(t = head) {
  if (!cur) { sizeCv(); cx.fillStyle = '#0b0b0c'; cx.fillRect(0, 0, cv.width, cv.height); return; }
  const n = ++stillN, T = cur.T; sizeCv(); head = clamp(t, 0, Math.max(0, T.total - .001)); paintHead(); const tt = Math.min(head, Math.max(0, T.body - .02));
  const g = T.segs.find(g => tt < g.t0 + g.b - g.a) || T.segs[T.segs.length - 1], o = T.over.find(o => head >= o.a && head < o.b); if (!g) return;
  const go1 = async (s, at, k) => { if (s.img) return di(s); const v = elOf(s, k); if (!v) return null; await seekTo(v, at); return dv(v); };
  const a = await go1(g.src, g.a + tt - g.t0, 0), b = o ? await go1(o.src, (o.from + head - o.a) % Math.max(.1, o.src.dur), 2) : null; if (n !== stillN || playing) return; compose(cx, cv.width, cv.height, T, head, x => x === o ? b : a);
}
async function play(from = head) {
  if (playing) return stop(); if (!cur) return; stop(); const my = runId, T = cur.T; if (!T.segs.length) return; if (from >= T.total - .1) from = 0; playing = true; paintPlay(); await loadFont();
  if (client.music) { if (musicFor !== client.music) { musicFor = client.music; musicEl = new Audio(URL.createObjectURL(client.music)); musicEl.loop = true; } musicEl.volume = clamp(STY.mvol / 100, 0, 1); musicEl.currentTime = 0; musicEl.play().catch(() => {}); } else musicEl = musicFor = null;
  let i = T.segs.findIndex(g => from < g.t0 + g.b - g.a), ov = null, pre = null; const slot = i => i % 2;
  const prep = async (i, t) => { const g = T.segs[i]; if (!g || g.src.img) return; const v = elOf(g.src, slot(i)); if (!v) return; v.muted = !!g.clip.mute; await seekTo(v, t ?? g.a); };
  if (i >= 0) { await prep(i, T.segs[i].a + from - T.segs[i].t0); } const paint = (t, d) => { head = t; const o = T.over.find(o => t >= o.a && t < o.b); if (o !== ov) { if (ov && !ov.src.img) elOf(ov.src, 2).pause(); ov = o; if (o && !o.src.img) { const v = elOf(o.src, 2); v.muted = true; v.loop = true; v.currentTime = o.from + t - o.a; v.play().catch(() => {}); } } compose(cx, cv.width, cv.height, T, t, x => x === o ? (o.src.img ? di(o.src) : dv(elOf(o.src, 2))) : d); paintHead(); };
  for (; i >= 0 && i < T.segs.length && my === runId; i++) { const g = T.segs[i], len = g.b - g.a; if (pre) await pre; const v = g.src.img ? null : elOf(g.src, slot(i)), st = performance.now(), off = Math.max(0, from - g.t0); if (v) await v.play().catch(() => {}); pre = prep(i + 1);
    await new Promise(res => { const tick = () => { if (my !== runId) { v && v.pause(); return res(); } const e = v ? v.currentTime - g.a : off + (performance.now() - st) / 1000; if (e >= len - .02 || v && (v.ended || v.paused && performance.now() - st > 1500)) { v && v.pause(); return res(); } paint(g.t0 + clamp(e, 0, len), v ? dv(v) : di(g.src)); requestAnimationFrame(tick); }; tick(); }); }
  if (my === runId && STY.end) { const g = T.segs[T.segs.length - 1], st = performance.now() - Math.max(0, from - T.body) * 1000, v = g.src.img ? null : elOf(g.src, slot(T.segs.length - 1)); await new Promise(res => { const tick = () => { const e = (performance.now() - st) / 1000; if (my !== runId || e >= 2) return res(); head = T.body + e; compose(cx, cv.width, cv.height, T, head, () => v ? dv(v) : di(g.src)); paintHead(); requestAnimationFrame(tick); }; tick(); }); }
  if (my === runId) { stop(); head = 0; still(0); }
}

/* ---------- mezcla de audio ---------- */
function noiseBuf(c, len, fn) { const b = c.createBuffer(1, len * 48000 | 0, 48000), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = fn(i / d.length, i / 48000); return b; }
let musicPcm = null, musicPcmFor = null;
async function mix(T) {
  const N = Math.ceil(T.total * 48000), voice = new Float32Array(N), FA = 288;
  for (const g of T.segs) { if (g.clip.mute || g.src.img) continue; const s = await segAudio(g.src, g.a, g.b, STY.denoise), at = Math.round(g.t0 * 48000), L = Math.min(s.length, N - at); for (let i = 0; i < L; i++) voice[at + i] += s[i] * Math.min(1, i / FA, (L - i) / FA); }
  // nivela la voz: volumen medio de las partes habladas, igual en todos los anuncios
  let e = 0, n = 0; const F = 4800, lv = []; for (let i = 0; i + F <= N; i += F) { let q = 0; for (let j = 0; j < F; j++) q += voice[i + j] ** 2; lv.push(q / F); } const mx = Math.max(1e-9, ...lv); lv.forEach(q => { if (q > mx * .03) { e += q; n++; } }); const rms = Math.sqrt(e / Math.max(1, n)), G = n && rms > 1e-4 ? clamp(.105 / rms, .2, 12) : 1;
  const C = new OfflineAudioContext(2, N, 48000), out = C.createDynamicsCompressor(); out.threshold.value = -4; out.ratio.value = 18; out.attack.value = .002; out.release.value = .08; out.knee.value = 2; out.connect(C.destination);
  const vb = C.createBuffer(1, N, 48000); vb.copyToChannel(voice, 0); const v = C.createBufferSource(); v.buffer = vb; const hp = C.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 85; const pr = C.createBiquadFilter(); pr.type = 'peaking'; pr.frequency.value = 3200; pr.Q.value = .8; pr.gain.value = 2.5; const co = C.createDynamicsCompressor(); co.threshold.value = -22; co.ratio.value = 3; co.attack.value = .005; co.release.value = .12; const gv = C.createGain(); gv.gain.value = G; v.connect(gv).connect(hp).connect(pr).connect(co).connect(out); v.start();
  if (client.music) try { if (musicPcmFor !== client.music) { musicPcm = await C.decodeAudioData(await client.music.arrayBuffer()); musicPcmFor = client.music; } const m = C.createBufferSource(); m.buffer = musicPcm; m.loop = true; const g = C.createGain(), lo = STY.mvol / 100 * .8, hi = Math.min(1, lo * 1.9); g.gain.value = lo; let was = lo; lv.forEach((q, i) => { const sp = lv.slice(i, i + 6).some(z => z > mx * .02), to = sp ? lo : hi; if (to !== was) { g.gain.setTargetAtTime(to, i * .1, sp ? .06 : .25); was = to; } }); g.gain.setTargetAtTime(0, Math.max(0, T.total - .5), .15); m.connect(g).connect(out); m.start(); } catch {}
  if (STY.sfx) { const V = STY.sfxVol / 100, hit = (b, t, k) => { const s = C.createBufferSource(), g = C.createGain(); s.buffer = b; g.gain.value = V * k; s.connect(g).connect(out); s.start(Math.max(0, t)); return s; }; let y = 0; const who = noiseBuf(C, .34, x => { const c = .04 + .5 * Math.sin(Math.PI * x) ** 2; y += c * (Math.random() * 2 - 1 - y); return y * Math.sin(Math.PI * x) ** 2; }), pop = noiseBuf(C, .09, (x, t) => Math.sin(2 * Math.PI * (420 + 900 * x) * t) * (1 - x) ** 3);
    T.parts.forEach((p, i) => { if (i) hit(who, p.a - .17, .8); if (p.text) hit(pop, p.a + .02, .35); }); T.over.forEach(o => hit(who, o.a - .14, .45)); T.cards.forEach(o => hit(pop, o.a + .02, .5)); if (STY.end) hit(who, T.body - .17, .8); }
  const r = await C.startRendering(); let pk = 0; for (let c = 0; c < 2; c++) for (const s of r.getChannelData(c)) if (Math.abs(s) > pk) pk = Math.abs(s); if (pk > .94) for (let c = 0; c < 2; c++) { const d = r.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= .94 / pk; } return r;
}

/* ---------- exportación: cuadro por cuadro, sin esperar el tiempo real ---------- */
const FPS = 30; let codecs = null;
const getCodecs = () => codecs ||= (async () => { if (!window.VideoEncoder || !MB) return null; try { if (!await MB.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: 48000, bitrate: 160000 })) { await loadScript('lib/aac.js'); registerAacEncoder(); } } catch (e) { console.warn(e); } const v = await MB.getFirstEncodableVideoCodec(['avc', 'vp9'], { width: 1080, height: 1920, bitrate: 9e6 }), a = await MB.getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: 48000, bitrate: 160000 }); return v ? { v, a } : null; })();
async function* framesOf(src, times) { // un cuadro por instante pedido; { d, free }
  if (src.img) { const d = di(src); for (const _ of times) yield { d, free() {} }; return; } const { v } = await tracks(src);
  if (v) { let last = null; try { for await (const s of new MB.VideoSampleSink(v).samplesAtTimestamps(times)) { if (s) { last && last.close(); last = s; } yield { d: last ? { w: last.displayWidth, h: last.displayHeight, draw: (x, ...a) => last.draw(x, ...a) } : null, free() {} }; } } finally { last && last.close(); } return; }
  for (const t of times) { const d = await withEye(src, async e => { await seekTo(e, t); return dv(e); }); yield { d, free() {} }; }
}
async function renderAd(ad, fmt, onP, ctl) {
  const K = await getCodecs(); if (!K) throw new Error('Este navegador no puede exportar. Usá Chrome o Edge actualizados en la compu.'); await loadLogo(); await loadFont(ad.st); if (fxOn(ad.st) && !SEG) throw new Error('No pude cargar el recorte de fondo. Recargá la página o poné el fondo Original.');
  const T = timeline(ad), [W, H] = FMT[fmt], can = new OffscreenCanvas(W, H), x = can.getContext('2d', { alpha: false }), total = Math.max(1, Math.round(T.total * FPS));
  const au = await mix(T); if (ctl.stop) return null; const out = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new MB.BufferTarget() }), vs = new MB.CanvasSource(can, { codec: K.v, bitrate: 9e6, keyFrameInterval: 2 }); out.addVideoTrack(vs, { frameRate: FPS }); let as = null; if (K.a) { as = new MB.AudioBufferSource({ codec: K.a, bitrate: 160000 }); out.addAudioTrack(as); } await out.start();
  if (as) { await as.add(au); as.close(); }
  const at = (g, f) => g.a + f / FPS - g.t0, gen = new Map(), last = new Map(), fr = Array.from({ length: total }, (_, f) => f), segAt = f => { const t = Math.min(f / FPS, T.body - 1e-4); return T.segs.find(g => t < g.t0 + g.b - g.a) || T.segs[T.segs.length - 1]; }, ovAt = f => T.over.find(o => f / FPS >= o.a && f / FPS < o.b && f / FPS < T.body); const need = new Map(); fr.forEach(f => { const g = segAt(f), k = ovAt(f) || g; if (!need.has(k)) need.set(k, []); if (f / FPS < T.body) need.get(k).push(k.clip ? clamp(at(g, f), 0, g.b) : k.src.img ? 0 : (k.from + f / FPS - k.a) % Math.max(.1, k.src.dur - .05)); });
  try { for (const f of fr) { if (ctl.stop) { await out.cancel(); return null; } const k = ovAt(f) || segAt(f); if (!gen.has(k)) { for (const [o, g] of gen) if (o !== k && !(o.clip === undefined) && o.t0 + o.b - o.a <= f / FPS) { await g.return(); gen.delete(o); } gen.set(k, framesOf(k.src, need.get(k))); } if (f / FPS < T.body) { const r = await gen.get(k).next(); if (!r.done && r.value.d) last.set(k, r.value.d); }
      compose(x, W, H, T, f / FPS, () => last.get(k)); if (!SEG && fxOn(ad.st)) throw new Error('Se cortó el recorte de fondo. Recargá la página y exportá de nuevo.'); await vs.add(f / FPS, 1 / FPS); if (f % 6 === 0) { onP(f / total); if (f % 24 === 0) await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } }
  } finally { for (const g of gen.values()) await g.return(); }
  vs.close(); await out.finalize(); return new Blob([out.target.buffer], { type: 'video/mp4' });
}
function srt(T) { const f = t => { const ms = Math.max(0, Math.round(t * 1000)), s = Math.floor(ms / 1000); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(v => String(v).padStart(2, '0')).join(':') + ',' + String(ms % 1000).padStart(3, '0'); }; return T.caps.map((c, i) => `${i + 1}\n${f(c.a)} --> ${f(c.end)}\n${c.ws.map(w => w.t).join(' ')}\n`).join('\n'); }
