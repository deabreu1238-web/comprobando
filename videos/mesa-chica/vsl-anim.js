// VSL animado de La Mesa Chica · sincronizado con la voz de Fran · 1080x1920 · 30 fps · 67,25 s
// Estilo de la landing: carbón con resplandor dorado, títulos Poppins gruesos, rojo para el llamado.
(function () {
  'use strict';
  var W = 1080, H = 1920, FULL = 67.25;
  // Versión sin cifras de facturación: se saltean tramos del audio original (lo define CUTS al renderizar).
  var CUTS = window.CUTS || [], DUR = CUTS.reduce(function (d, c) { return d - (c[1] - c[0]); }, FULL);
  function src(t) { CUTS.forEach(function (c) { if (t >= c[0]) t += c[1] - c[0]; }); return t; }
  var C = { ink: '#ffffff', mut: 'rgba(255,255,255,.7)', dim: 'rgba(255,255,255,.42)', gold: '#ffc83d', gold2: '#ffe08a', red: '#e3262b', green: '#34d399', bad: '#ff5b57', card: '#1c1c1c', line: 'rgba(255,255,255,.12)', gline: 'rgba(255,200,61,.6)' };
  var P = 'Poppins, Inter, sans-serif', I = 'Inter, sans-serif';

  // ------------------------------------------------------------ guion exacto con tiempos (sale de los subtítulos del video)
  var SUBS = [
    [0.0, 1.15, 'Si llegaste hasta acá,'], [1.2, 2.15, 'es porque tenés un panel,'], [2.2, 3.4, 'invertís en pauta'], [3.45, 5.6, 'y sentís que podrías estar facturando mucho más.'],
    [5.7, 6.8, 'Mi nombre es Francisco'], [6.85, 8.1, 'y en los últimos seis años'], [8.15, 11.1, 'manejé más de 600.000 dólares en pauta para mis clientes.'],
    [11.25, 12.9, 'Y el problema es siempre el mismo:'], [12.95, 14.7, 'creativos que no convierten,'], [14.75, 16.2, 'líneas de WhatsApp que se caen,'], [16.25, 17.45, 'pauta que no es rentable.'],
    [17.5, 18.95, 'No es falta de ganas,'], [19.0, 20.3, 'es problema de sistema.'], [20.4, 22.9, 'Por eso desarrollamos La Mesa Chica.'],
    [23.1, 24.4, 'Trabajamos 1 a 1,'], [24.45, 25.95, 'siempre al lado tuyo.'], [26.0, 27.4, 'Te enseñamos paso a paso'], [27.45, 29.6, 'cómo lanzar una campaña en Meta,'], [29.65, 30.4, 'escalarla'], [30.45, 32.1, 'y lograr ser rentable.'],
    [32.2, 34.4, 'Ya somos más de 100 casos de éxito'], [34.45, 35.9, 'en toda Latinoamérica,'], [36.0, 39.4, 'con paneles facturando más de 175.000 dólares por mes.'],
    [39.5, 40.9, 'Si tenés un panel andando'], [40.95, 43.4, CUTS.length ? 'y querés escalar tu facturación,' : 'y querés escalar tu facturación a estos números,'], [43.45, 44.7, 'aplicá en el formulario de abajo'], [44.75, 46.6, 'y vemos si podés ser parte de nuestro equipo.'],
    [46.7, 49.9, 'Los principales módulos que vas a encontrar dentro de nuestra academia son:'], [50.0, 51.9, 'estructuras de WhatsApp,'], [51.95, 53.1, 'estructuras de campaña,'], [53.15, 55.5, 'cómo escalar esas campañas dentro de Facebook,'],
    [55.55, 58.9, 'planes de contingencia para no batallar con las caídas de Facebook,'], [58.95, 60.4, 'validación de creativos.'],
    [60.5, 62.4, 'Si estás preparado para formar parte'], [62.45, 63.6, 'de La Mesa Chica,'], [63.65, 64.95, 'completá el formulario acá abajo'], [65.0, 67.25, 'y vemos si podés ser parte.']
  ];

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function p(t, a, d) { return clamp((t - a) / d, 0, 1); }
  function eo(x) { return 1 - Math.pow(1 - x, 3); }
  function eo5(x) { return 1 - Math.pow(1 - x, 5); }
  function eio(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function back(x) { var c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function font(ctx, w, s, f, sp) { ctx.font = w + ' ' + s + 'px ' + (f || P); try { ctx.letterSpacing = (sp != null ? sp : (f === I ? 0 : -s * .02)) + 'px'; } catch (e) {} }
  function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(ctx, s, x, y, o) { o = o || {}; font(ctx, o.w || 800, o.s || 60, o.f, o.sp); ctx.textAlign = o.a || 'center'; ctx.textBaseline = 'alphabetic'; var b = ctx.globalAlpha; ctx.globalAlpha = b * (o.al == null ? 1 : o.al); if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 40; } ctx.fillStyle = o.c || C.ink; ctx.fillText(s, x, y); ctx.shadowBlur = 0; ctx.globalAlpha = b; return ctx.measureText(s).width; }
  function gcard(ctx, x, y, w, h, r, edge) {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
    var g = ctx.createLinearGradient(x, y, x + w * .6, y + h); g.addColorStop(0, 'rgba(255,200,61,.16)'); g.addColorStop(.5, '#1c1c1c'); g.addColorStop(1, '#181818');
    ctx.fillStyle = g; rr(ctx, x, y, w, h, r); ctx.fill(); ctx.restore();
    ctx.strokeStyle = edge || C.gline; ctx.lineWidth = 3; rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r); ctx.stroke();
  }
  function xmark(ctx, x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.fillStyle = 'rgba(255,91,87,.18)'; ctx.beginPath(); ctx.arc(x, y, r * eo5(k), 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.bad; ctx.lineWidth = r * .2; ctx.lineCap = 'round'; var q = r * .38 * eo(p(k, .3, .7)); ctx.beginPath(); ctx.moveTo(x - q, y - q); ctx.lineTo(x + q, y + q); ctx.moveTo(x + q, y - q); ctx.lineTo(x - q, y + q); ctx.stroke(); ctx.restore(); }
  function check(ctx, x, y, r, k, col) {
    if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.fillStyle = col || C.green; ctx.beginPath(); ctx.arc(x, y, r * eo5(k), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#06210f'; ctx.lineWidth = r * .2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; var q = p(k, .3, .7);
    ctx.beginPath(); ctx.moveTo(x - r * .42, y + r * .02); var mx = x - r * .1, my = y + r * .32; if (q < .4) ctx.lineTo(lerp(x - r * .42, mx, q / .4), lerp(y + r * .02, my, q / .4)); else { ctx.lineTo(mx, my); ctx.lineTo(lerp(mx, x + r * .45, (q - .4) / .6), lerp(my, y - r * .3, (q - .4) / .6)); } ctx.stroke(); ctx.restore();
  }
  function vis(t, a, b, fi, fo) { if (t < a || t > b) return 0; return Math.min(eo(p(t, a, fi || .35)), 1 - eio(p(t, b - (fo || .3), fo || .3))); }
  function mark(ctx, x, y, r, t0, t) {
    var k = eo(p(t, t0, .8)); ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = C.gold; ctx.lineWidth = r * .1; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,200,61,.6)'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(0, 0, r * .5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.shadowBlur = 0;
    for (var i = 0; i < 8; i++) { var kk = eo5(p(t, t0 + .3 + i * .05, .35)); if (kk <= 0) continue; var an = -Math.PI / 2 + i * Math.PI / 4; ctx.fillStyle = i ? C.gold : C.gold2; ctx.globalAlpha = i % 2 ? .75 : 1; ctx.beginPath(); ctx.arc(Math.cos(an) * r * .9, Math.sin(an) * r * .9, r * (i % 2 ? .1 : .12) * kk, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  function face(ctx, x, y, r, k) {
    if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; var s = lerp(.85, 1, eo5(k));
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(255,200,61,.5)'; ctx.shadowBlur = 60; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0, 0, r + 8, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
    if (window.IMG) ctx.drawImage(window.IMG, -r, -r, r * 2, r * 2); else { ctx.fillStyle = '#333'; ctx.fillRect(-r, -r, r * 2, r * 2); }
    ctx.restore(); ctx.restore();
  }
  function wrap(ctx, s, maxw) { var words = s.split(' '), lines = [], cur = ''; words.forEach(function (w) { var t2 = cur ? cur + ' ' + w : w; if (ctx.measureText(t2).width > maxw && cur) { lines.push(cur); cur = w; } else cur = t2; }); if (cur) lines.push(cur); return lines; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  // ------------------------------------------------------------ fondo
  function bg(ctx, t) {
    ctx.fillStyle = '#121212'; ctx.fillRect(0, 0, W, H);
    var cx = W / 2 + Math.sin(t * .25) * 80, cy = 820 + Math.cos(t * .2) * 60;
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 900); g.addColorStop(0, 'rgba(255,190,40,.22)'); g.addColorStop(.5, 'rgba(255,190,40,.06)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,.03)'; ctx.lineWidth = 2; for (var i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(W / 2, 820, 520 + i * 160 + (t * 18 % 160), 0, Math.PI * 2); ctx.stroke(); }
  }
  function post(ctx, t) {
    var v = ctx.createRadialGradient(W / 2, H * .45, W * .3, W / 2, H * .45, H * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  function brand(ctx, t) {
    font(ctx, 800, 34, P, 5); var tw = ctx.measureText('LA MESA CHICA').width, x0 = W / 2 - (tw + 66) / 2;
    ctx.save(); ctx.translate(x0 + 22, 150); var r = 22; ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r * .5, 0, Math.PI * 2); ctx.stroke();
    for (var i = 0; i < 8; i++) { var an = i * Math.PI / 4; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(Math.cos(an) * r * .95, Math.sin(an) * r * .95, 3.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore(); txt(ctx, 'LA MESA CHICA', x0 + 66, 162, { w: 800, s: 34, sp: 5, a: 'left' });
  }
  // subtítulos: siempre legibles, la palabra clave sale en dorado
  function subs(ctx, t) {
    var cur = null; for (var i = 0; i < SUBS.length; i++) if (t >= SUBS[i][0] && t < SUBS[i][1] + .05) { cur = SUBS[i]; break; } if (!cur) return;
    var k = eo(p(t, cur[0], .18)); font(ctx, 700, 50, I, 0); var lines = wrap(ctx, cur[2], 900);
    var y0 = 1640 - (lines.length - 1) * 33, h = lines.length * 66 + 34;
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(0,0,0,.62)'; var mw = 0; lines.forEach(function (l) { mw = Math.max(mw, ctx.measureText(l).width); }); rr(ctx, W / 2 - mw / 2 - 30, y0 - 56, mw + 60, h, 22); ctx.fill();
    lines.forEach(function (l, j) { txt(ctx, l, W / 2, y0 + j * 66 + (1 - k) * 10, { w: 700, s: 50, f: I, sp: 0 }); });
    ctx.restore();
  }

  // ------------------------------------------------------------ 1. gancho (0 – 5,6)
  function hook(ctx, t) {
    var v = vis(t, 0, 5.65, .01); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var up = eio(p(t, 1.0, .5)), ty = lerp(820, 420, up), ts = lerp(120, 76, up);
    ['Si llegaste', 'hasta acá,'].forEach(function (l, i) { var k = eo5(p(t, .05 + i * .12, .5)); ctx.save(); ctx.beginPath(); ctx.rect(0, ty - ts * 1.05 + i * ts * 1.05 - 10, W, ts * 1.25); ctx.clip(); txt(ctx, l, W / 2, ty + i * ts * 1.05 + (1 - k) * ts, { s: ts, c: i ? C.gold : C.ink }); ctx.restore(); });
    var rows = [[1.2, 'Tenés un panel', 'panel'], [2.2, 'Invertís en pauta', 'pauta'], [3.45, 'Podrías facturar', 'mas']];
    rows.forEach(function (r, i) {
      var k = eo5(p(t, r[0], .55)); if (k <= 0) return; var x = 100 + (1 - k) * 80, y = 640 + i * 250, w = 880, h = 210;
      ctx.save(); ctx.globalAlpha *= k; gcard(ctx, x, y, w, h, 28);
      ctx.fillStyle = 'rgba(255,200,61,.14)'; rr(ctx, x + 36, y + 45, 120, 120, 26); ctx.fill();
      var cx = x + 96, cy = y + 105; ctx.strokeStyle = C.gold; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
      if (r[2] === 'panel') { rr(ctx, cx - 34, cy - 30, 68, 52, 8); ctx.moveTo(cx - 14, cy + 34); ctx.lineTo(cx + 14, cy + 34); ctx.moveTo(cx - 18, cy + 4); ctx.lineTo(cx - 18, cy + 8); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx, cy + 8); ctx.moveTo(cx + 18, cy - 14); ctx.lineTo(cx + 18, cy + 8); }
      else if (r[2] === 'pauta') { ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.moveTo(cx + 10, cy - 16); ctx.lineTo(cx - 6, cy - 16); ctx.quadraticCurveTo(cx - 16, cy - 16, cx - 14, cy - 6); ctx.lineTo(cx - 8, cy + 4); ctx.lineTo(cx - 8, cy + 26); }
      else { ctx.moveTo(cx - 34, cy + 26); ctx.lineTo(cx - 10, cy); ctx.lineTo(cx + 6, cy + 14); ctx.lineTo(cx + 34, cy - 22); ctx.moveTo(cx + 14, cy - 24); ctx.lineTo(cx + 36, cy - 24); ctx.lineTo(cx + 36, cy - 2); }
      ctx.stroke();
      txt(ctx, r[1], x + 196, y + 122, { s: 60, a: 'left' });
      if (i === 2) { var km = eo5(p(t, 4.75, .5)); if (km > 0) { ctx.save(); ctx.globalAlpha *= km; ctx.translate(x + w - 40, y + 125); ctx.scale(lerp(.6, 1, back(km)), lerp(.6, 1, back(km))); txt(ctx, '↑', 0, 0, { s: 90, a: 'right', c: C.gold, glow: 'rgba(255,200,61,.7)' }); ctx.restore(); } }
      check(ctx, x + w - 70, y + h / 2, 34, i < 2 ? p(t, r[0] + .6, .4) : 0);
      ctx.restore();
    });
    var km2 = eo5(p(t, 4.8, .5)); if (km2 > 0) { ctx.save(); ctx.globalAlpha *= km2; ctx.translate(W / 2, 1450); var s = lerp(.7, 1, back(km2)); ctx.scale(s, s); txt(ctx, 'mucho más', 0, 0, { s: 130, c: C.gold, glow: 'rgba(255,200,61,.6)' }); ctx.restore(); }
    ctx.restore();
  }

  // ------------------------------------------------------------ 2. Francisco (5,6 – 11,2)
  function who(ctx, t) {
    var v = vis(t, 5.6, 11.2); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    face(ctx, W / 2, 560, 200, eo5(p(t, 5.65, .7)));
    var kn = eo5(p(t, 5.8, .6)); ctx.save(); ctx.beginPath(); ctx.rect(0, 790, W, 150); ctx.clip(); txt(ctx, 'Francisco', W / 2, 900 + (1 - kn) * 140, { s: 116 }); ctx.restore();
    txt(ctx, 'FUNDADOR DE LA MESA CHICA', W / 2, 968, { w: 700, s: 30, f: P, sp: 5, c: C.gold, al: eo(p(t, 6.2, .5)) });
    var k1 = eo5(p(t, 6.9, .6)), k2 = eo5(p(t, 8.25, .6));
    if (k1 > 0) { ctx.save(); ctx.globalAlpha *= k1; ctx.translate(0, (1 - k1) * 60); gcard(ctx, 80, 1060, 380, 330, 30); txt(ctx, '6', 270, 1250, { s: 190, c: C.gold, glow: 'rgba(255,200,61,.5)' }); txt(ctx, 'años', 270, 1320, { s: 52 }); txt(ctx, 'manejando pauta', 270, 1365, { w: 600, s: 30, f: I, c: C.mut }); ctx.restore(); }
    if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2; ctx.translate(0, (1 - k2) * 60); gcard(ctx, 490, 1060, 510, 330, 30);
      var n = 600000 * eio(p(t, 8.5, 1.6)); txt(ctx, 'más de', 745, 1150, { w: 700, s: 36, c: C.mut }); txt(ctx, '$' + fmt(n), 745, 1255, { s: 96, c: C.gold, glow: 'rgba(255,200,61,.5)' }); txt(ctx, 'USD en pauta', 745, 1320, { s: 46 }); txt(ctx, 'para clientes', 745, 1365, { w: 600, s: 30, f: I, c: C.mut }); ctx.restore(); }
    ctx.restore();
  }

  // ------------------------------------------------------------ 3. el problema (11,25 – 17,5)
  var PAINS = [[12.95, 'Creativos que', 'no convierten', 'CTR 0,4%'], [14.75, 'Líneas de WhatsApp', 'que se caen', '3 de 5 caídas'], [16.25, 'Pauta que', 'no es rentable', 'ROAS 0,8x']];
  function problem(ctx, t) {
    var v = vis(t, 11.25, 17.5); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var k = eo5(p(t, 11.3, .6)); txt(ctx, 'Y el problema', W / 2, 420 + (1 - k) * 30, { s: 96, al: k }); txt(ctx, 'es siempre el mismo', W / 2, 520 + (1 - k) * 30, { s: 76, c: C.bad, al: k });
    PAINS.forEach(function (pp, i) {
      var kc = eo5(p(t, pp[0], .55)); if (kc <= 0) return; var x = 80 + (1 - kc) * -80, y = 640 + i * 270, w = 920, h = 230;
      var shake = t > pp[0] + .6 && t < pp[0] + 1 ? Math.sin(t * 90) * 5 : 0;
      ctx.save(); ctx.globalAlpha *= kc; ctx.translate(shake, 0); gcard(ctx, x, y, w, h, 28, 'rgba(255,91,87,.55)');
      xmark(ctx, x + 90, y + h / 2, 50, p(t, pp[0] + .2, .5));
      txt(ctx, pp[1], x + 170, y + 100, { s: 44, a: 'left' }); txt(ctx, pp[2], x + 170, y + 158, { s: 44, a: 'left', c: C.bad });
      ctx.fillStyle = 'rgba(255,91,87,.14)'; rr(ctx, x + w - 215, y + h / 2 - 30, 185, 60, 30); ctx.fill(); txt(ctx, pp[3], x + w - 122, y + h / 2 + 10, { w: 700, s: 26, f: I, c: C.bad });
      ctx.restore();
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 4. sistema (17,5 – 20,35)
  function system(ctx, t) {
    var v = vis(t, 17.5, 20.35); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var k1 = eo5(p(t, 17.5, .5)); txt(ctx, 'No es falta', W / 2, 640 + (1 - k1) * 40, { s: 110, c: C.mut, al: k1 }); txt(ctx, 'de ganas,', W / 2, 760 + (1 - k1) * 40, { s: 110, c: C.mut, al: k1 });
    var ks = eio(p(t, 18.55, .4)); if (ks > 0) { ctx.strokeStyle = C.bad; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(170, 610); ctx.lineTo(lerp(170, 910, ks), 610 + 120 * ks); ctx.stroke(); }
    var k2 = eo5(p(t, 19.0, .5)); if (k2 > 0) { txt(ctx, 'es problema de', W / 2, 980 + (1 - k2) * 30, { s: 76, al: k2 }); ctx.save(); ctx.globalAlpha *= k2; ctx.translate(W / 2, 1180); var s = lerp(.6, 1, back(eo(p(t, 19.35, .5)))); ctx.scale(s, s); txt(ctx, 'SISTEMA', 0, 0, { s: 200, c: C.gold, glow: 'rgba(255,200,61,.7)' }); ctx.restore(); }
    ctx.restore();
  }

  // ------------------------------------------------------------ 5. la mesa chica (20,4 – 23)
  function logo(ctx, t) {
    var v = vis(t, 20.4, 23.0); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    txt(ctx, 'Por eso desarrollamos', W / 2, 470, { w: 700, s: 56, c: C.mut, al: eo(p(t, 20.45, .4)) });
    mark(ctx, W / 2, 820, 300, 21.2, t);
    ['LA MESA', 'CHICA'].forEach(function (s, i) { var k = eo5(p(t, 21.5 + i * .14, .6)); ctx.save(); ctx.beginPath(); ctx.rect(0, 1080 + i * 160, W, 165); ctx.clip(); txt(ctx, s, W / 2, 1220 + i * 160 + (1 - k) * 160, { w: 900, s: 160, c: i ? C.gold : C.ink, glow: i ? 'rgba(255,200,61,.6)' : null, sp: 4 }); ctx.restore(); });
    var fl = 1 - p(t, 21.15, .5); if (t > 21.15 && fl > 0) { ctx.fillStyle = 'rgba(255,230,170,' + (.35 * fl) + ')'; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }

  // ------------------------------------------------------------ 6. 1 a 1 (23,1 – 26)
  function onebyone(ctx, t) {
    var v = vis(t, 23.1, 26.0); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var k = eo5(p(t, 23.15, .6)); ctx.save(); ctx.translate(W / 2, 700); var s = lerp(.5, 1, back(k)); ctx.scale(s, s); ctx.globalAlpha *= k; txt(ctx, '1 a 1', 0, 0, { s: 260, c: C.gold, glow: 'rgba(255,200,61,.6)' }); ctx.restore();
    var ka = eo5(p(t, 23.6, .6)); face(ctx, 290, 1080, 150, ka);
    var kb = eo5(p(t, 23.8, .6)); if (kb > 0) { ctx.save(); ctx.globalAlpha *= kb; ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(790, 1080, 150, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(790, 1045, 52, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.save(); ctx.beginPath(); ctx.arc(790, 1080, 150, 0, Math.PI * 2); ctx.clip(); ctx.beginPath(); ctx.ellipse(790, 1190, 100, 80, 0, Math.PI, 0); ctx.fill(); ctx.restore(); ctx.restore(); }
    txt(ctx, 'Fran', 290, 1290, { w: 700, s: 44, al: ka }); txt(ctx, 'Vos', 790, 1290, { w: 700, s: 44, al: kb });
    var kl = eio(p(t, 24.3, .7)); if (kl > 0) { ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 60; ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(460, 1080); ctx.lineTo(lerp(460, 620, kl), 1080); ctx.stroke(); ctx.setLineDash([]);
      var kh = eo5(p(t, 24.9, .5)); if (kh > 0) { ctx.save(); ctx.translate(540, 1080); ctx.scale(kh * (1 + .06 * Math.sin(t * 8)), kh * (1 + .06 * Math.sin(t * 8))); ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(0, 22); ctx.bezierCurveTo(-46, -8, -30, -48, 0, -24); ctx.bezierCurveTo(30, -48, 46, -8, 0, 22); ctx.fill(); ctx.restore(); } }
    ctx.restore();
  }

  // ------------------------------------------------------------ 7. paso a paso (26 – 32,1)
  var STEPS = [[27.6, 'Lanzar', 'una campaña en Meta'], [29.65, 'Escalar', 'la campaña'], [30.45, 'Ser rentable', 'mes a mes']];
  function steps(ctx, t) {
    var v = vis(t, 26.0, 32.15); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var k = eo5(p(t, 26.05, .6)); txt(ctx, 'Te enseñamos', W / 2, 420 + (1 - k) * 30, { s: 92, al: k }); txt(ctx, 'paso a paso', W / 2, 520 + (1 - k) * 30, { s: 92, c: C.gold, al: k });
    var x0 = 200, y0 = 700, gap = 270, prog = 0; STEPS.forEach(function (s, i) { if (t > s[0]) prog = Math.max(prog, i + eio(p(t, s[0], .5))); });
    ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + gap * 2); ctx.stroke();
    var py = y0 + gap * clamp(prog - 1, 0, 2); if (prog > 1) { ctx.strokeStyle = C.green; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, py); ctx.stroke(); }
    STEPS.forEach(function (s, i) {
      var y = y0 + i * gap, ka = eo5(p(t, 26.6 + i * .15, .5)), kd = p(t, s[0], .5);
      ctx.save(); ctx.globalAlpha *= ka;
      ctx.fillStyle = kd > 0 ? C.green : '#2a2a2a'; ctx.beginPath(); ctx.arc(x0, y, 58, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = kd > 0 ? C.green : 'rgba(255,255,255,.3)'; ctx.lineWidth = 5; ctx.stroke();
      if (kd > 0) check(ctx, x0, y, 58, kd); else txt(ctx, String(i + 1), x0, y + 22, { s: 60, c: C.dim });
      txt(ctx, s[1], x0 + 110, y + 4, { s: 80, a: 'left', c: kd > 0 ? C.ink : C.dim }); txt(ctx, s[2], x0 + 112, y + 60, { w: 600, s: 36, f: I, a: 'left', c: C.mut, al: kd > 0 ? 1 : .5 });
      ctx.restore();
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 8. prueba social (32,2 – 39,45)
  function proof(ctx, t) {
    var vA = vis(t, 32.2, 36.05); if (vA > 0) {
      ctx.save(); ctx.globalAlpha = vA;
      txt(ctx, 'Ya somos más de', W / 2, 460, { w: 700, s: 60, c: C.mut, al: eo(p(t, 32.25, .4)) });
      var n = Math.round(100 * eio(p(t, 32.9, 1.1))); ctx.save(); ctx.translate(W / 2, 760); var s = lerp(.7, 1, back(eo(p(t, 32.8, .5)))); ctx.scale(s, s); txt(ctx, '+' + n, 0, 0, { s: 300, c: C.gold, glow: 'rgba(255,200,61,.6)' }); ctx.restore();
      txt(ctx, 'casos de éxito', W / 2, 880, { s: 84, al: eo(p(t, 33.9, .5)) });
      var kl = eo5(p(t, 34.45, .6)); if (kl > 0) { ctx.save(); ctx.globalAlpha *= kl; ctx.fillStyle = 'rgba(255,200,61,.14)'; rr(ctx, W / 2 - 330, 950, 660, 90, 45); ctx.fill(); ctx.strokeStyle = C.gline; ctx.lineWidth = 3; rr(ctx, W / 2 - 330, 950, 660, 90, 45); ctx.stroke(); txt(ctx, 'en toda Latinoamérica', W / 2, 1010, { w: 700, s: 44, c: C.gold }); ctx.restore(); }
      for (var i = 0; i < 24; i++) { var kk = eo5(p(t, 33.0 + i * .045, .4)); if (kk <= 0) continue; var col = i % 6, row = Math.floor(i / 6), x = 135 + col * 162, y = 1120 + row * 92; ctx.save(); ctx.globalAlpha *= kk; ctx.fillStyle = 'rgba(255,255,255,.05)'; rr(ctx, x, y + (1 - kk) * 20, 146, 76, 16); ctx.fill(); ctx.fillStyle = 'rgba(255,200,61,.5)'; ctx.beginPath(); ctx.arc(x + 38, y + 38 + (1 - kk) * 20, 20, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x + 120, y + 22 + (1 - kk) * 20, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.15)'; rr(ctx, x + 68, y + 30 + (1 - kk) * 20, 50, 10, 5); ctx.fill(); rr(ctx, x + 68, y + 46 + (1 - kk) * 20, 34, 10, 5); ctx.fill(); ctx.restore(); }
      ctx.restore();
    }
    var vB = vis(t, 36.0, 39.45); if (vB > 0) {
      ctx.save(); ctx.globalAlpha = vB;
      txt(ctx, 'con paneles facturando', W / 2, 470, { s: 66, al: eo(p(t, 36.05, .4)) });
      txt(ctx, 'más de', W / 2, 600, { w: 700, s: 56, c: C.mut, al: eo(p(t, 37.6, .4)) });
      // barras que crecen detrás del número
      for (var b = 0; b < 7; b++) { var kb = eio(p(t, 36.3 + b * .12, .8)), bh = (140 + b * 70) * kb, bx = 150 + b * 118; ctx.fillStyle = 'rgba(255,200,61,' + (.08 + b * .025) + ')'; rr(ctx, bx, 1330 - bh, 84, bh, 12); ctx.fill(); }
      var kn = eo(p(t, 38.0, .9)); if (t > 37.9) { ctx.save(); ctx.translate(W / 2, 820); var s2 = lerp(.7, 1, back(eo(p(t, 37.9, .5)))); ctx.scale(s2, s2); txt(ctx, '$' + fmt(175000 * kn), 0, 0, { s: 180, c: C.gold, glow: 'rgba(255,200,61,.6)' }); ctx.restore(); }
      txt(ctx, 'dólares por mes', W / 2, 930, { s: 66, al: eo(p(t, 38.6, .4)) });
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ 9. aplicá (39,5 – 46,65)
  function apply(ctx, t) {
    var v = vis(t, 39.5, 46.65); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var kt = eo5(p(t, 39.55, .5)); txt(ctx, '¿Tenés un panel andando?', W / 2, 380 + (1 - kt) * 30, { s: 68, al: kt });
    var kc = eo5(p(t, 40.4, .7)), x = 110, y = 480, w = 860, h = 860; ctx.save(); ctx.globalAlpha *= kc; ctx.translate(0, (1 - kc) * 80);
    gcard(ctx, x, y, w, h, 34);
    txt(ctx, 'Aplicá a La Mesa Chica', x + 50, y + 95, { s: 50, a: 'left' });
    var F = [['Nombre', 'Martín'], ['WhatsApp', '11 2233 4455'], ['Facturación mensual', 'USD 10.000 a 30.000']];
    F.forEach(function (f, i) {
      var fy = y + 150 + i * 165, kf = p(t, 41.0 + i * .75, .7); txt(ctx, f[0], x + 50, fy + 30, { w: 600, s: 30, f: I, a: 'left', c: C.mut });
      ctx.fillStyle = '#111'; rr(ctx, x + 50, fy + 50, w - 100, 86, 16); ctx.fill(); ctx.strokeStyle = kf > 0 && kf < 1 ? C.gold : 'rgba(255,255,255,.18)'; ctx.lineWidth = 3; rr(ctx, x + 50, fy + 50, w - 100, 86, 16); ctx.stroke();
      var n = Math.floor(f[1].length * kf); if (n > 0) txt(ctx, f[1].slice(0, n), x + 80, fy + 107, { w: 600, s: 36, f: I, a: 'left' });
    });
    var bx = x + 50, by = y + 680, bw = w - 100, bh = 120, press = t > 44.05 && t < 44.35 ? .96 : 1, done = p(t, 44.75, .5);
    ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(press, press);
    ctx.shadowColor = 'rgba(227,38,43,.6)'; ctx.shadowBlur = 40; ctx.fillStyle = done > 0 ? C.green : C.red; rr(ctx, -bw / 2, -bh / 2, bw, bh, 22); ctx.fill(); ctx.shadowBlur = 0;
    txt(ctx, done > 0 ? '¡Aplicación enviada!' : 'COMPLETAR FORMULARIO', 0, 16, { s: 46, c: done > 0 ? '#06210f' : '#fff', sp: 1 });
    ctx.restore();
    // cursor
    var kcur = p(t, 43.4, .7); if (kcur > 0 && t < 45.2) { var cx = lerp(x + w - 120, bx + bw * .62, eio(kcur)), cy = lerp(y + 470, by + 70, eio(kcur)); ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 64); ctx.lineTo(16, 50); ctx.lineTo(28, 76); ctx.lineTo(40, 70); ctx.lineTo(28, 46); ctx.lineTo(48, 44); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      var rp = p(t, 44.05, .5); if (rp > 0 && rp < 1) { ctx.strokeStyle = 'rgba(255,255,255,' + (1 - rp) + ')'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, 20 + rp * 80, 0, Math.PI * 2); ctx.stroke(); } }
    ctx.restore();
    ctx.restore();
  }

  // ------------------------------------------------------------ 10. módulos (46,7 – 60,45)
  var MODS = [[50.0, '01', 'WhatsApp', 'Estructuras de WhatsApp'], [51.95, '02', 'Campañas', 'Estructuras de campaña'], [53.15, '03', 'Escala', 'Cómo escalar en Facebook'], [55.55, '04', 'Contingencia', 'Planes ante las caídas'], [58.95, '05', 'Creativos', 'Validación de creativos']];
  function modules(ctx, t) {
    var v = vis(t, 46.7, 60.45); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var k = eo5(p(t, 46.75, .6)); txt(ctx, 'Los módulos de', W / 2, 360 + (1 - k) * 30, { s: 76, al: k }); txt(ctx, 'la academia', W / 2, 450 + (1 - k) * 30, { s: 76, c: C.gold, al: k });
    var act = -1; MODS.forEach(function (m, i) { if (t >= m[0]) act = i; });
    MODS.forEach(function (m, i) {
      var y = 540 + i * 196, kp = eo5(p(t, 47.4 + i * .18, .5)), on = i === act, done = i < act, kk = eo(p(t, m[0], .4));
      if (kp <= 0) return; ctx.save(); ctx.globalAlpha *= kp * (act >= 0 && !on && !done ? .55 : 1); ctx.translate((1 - kp) * 80 + (on ? -12 * kk : 0), 0);
      if (on) gcard(ctx, 70, y, 940, 170, 26); else { ctx.fillStyle = 'rgba(255,255,255,.04)'; rr(ctx, 80, y, 920, 170, 26); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 3; rr(ctx, 80, y, 920, 170, 26); ctx.stroke(); }
      txt(ctx, m[1], 190, y + 118, { w: 900, s: 96, c: on || done ? C.gold : C.dim, glow: on ? 'rgba(255,200,61,.6)' : null });
      txt(ctx, 'MÓDULO', 300, y + 66, { w: 700, s: 24, f: I, a: 'left', c: C.mut, sp: 4 }); txt(ctx, m[2], 300, y + 126, { s: 56, a: 'left', c: on || done ? C.ink : C.mut });
      if (done) check(ctx, 930, y + 85, 34, 1);
      ctx.restore();
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 11. cierre (60,5 – 67,25)
  function outro(ctx, t) {
    var v = vis(t, 60.5, 67.3, .4, .01); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var k = eo5(p(t, 60.55, .6)); txt(ctx, '¿Estás preparado?', W / 2, 400 + (1 - k) * 30, { s: 84, al: k });
    mark(ctx, W / 2, 680, 220, 62.3, t);
    ['LA MESA', 'CHICA'].forEach(function (s, i) { var kk = eo5(p(t, 62.5 + i * .12, .6)); ctx.save(); ctx.beginPath(); ctx.rect(0, 860 + i * 130, W, 135); ctx.clip(); txt(ctx, s, W / 2, 975 + i * 130 + (1 - kk) * 130, { w: 900, s: 130, c: i ? C.gold : C.ink, glow: i ? 'rgba(255,200,61,.6)' : null, sp: 4 }); ctx.restore(); });
    var kb = eo5(p(t, 63.65, .6)); if (kb > 0) {
      var bw = 860, bh = 140, by = 1210, pulse = 1 + .03 * Math.sin(t * 6);
      ctx.save(); ctx.globalAlpha *= kb; ctx.translate(W / 2, by + bh / 2 + (1 - kb) * 50); ctx.scale(pulse, pulse);
      ctx.shadowColor = 'rgba(227,38,43,.7)'; ctx.shadowBlur = 50; ctx.fillStyle = C.red; rr(ctx, -bw / 2, -bh / 2, bw, bh, 26); ctx.fill(); ctx.shadowBlur = 0;
      txt(ctx, 'COMPLETAR FORMULARIO', 0, 18, { s: 54, sp: 1 }); ctx.restore();
      var bob = 12 * Math.sin(t * 7); ctx.save(); ctx.globalAlpha *= kb; ctx.strokeStyle = C.gold; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      [0, 34].forEach(function (o) { ctx.beginPath(); ctx.moveTo(W / 2 - 34, 1400 + o + bob); ctx.lineTo(W / 2, 1434 + o + bob); ctx.lineTo(W / 2 + 34, 1400 + o + bob); ctx.stroke(); }); ctx.restore();
    }
    ctx.restore();
  }

  function draw(ctx, t) {
    t = src(t);
    ctx.save(); bg(ctx, t);
    hook(ctx, t); who(ctx, t); problem(ctx, t); system(ctx, t); logo(ctx, t); onebyone(ctx, t); steps(ctx, t); proof(ctx, t); apply(ctx, t); modules(ctx, t); outro(ctx, t);
    post(ctx, t); brand(ctx, t); subs(ctx, t);
    ctx.restore();
  }
  window.ANIM = { W: W, H: H, DUR: DUR, draw: draw, src: src, faceAt: function (s) { return (s > 5.5 && s < 11.3) || (s > 23 && s < 26.1); } };
})();
