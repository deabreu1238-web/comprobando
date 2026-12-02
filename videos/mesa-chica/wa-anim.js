// "¿Otra vez WhatsApp caído?" · versión animada sincronizada con la voz de Fran · 1080x1920 · 30 fps · 22,25 s
(function () {
  'use strict';
  var W = 1080, H = 1920, CORR = !!window.CUTS, DUR = CORR ? 18.11 : 22.25;
  // Versión corregida: saca "más de 7 años de experiencia en el rubro" y cambia "no se nos caiga nunca más"
  // por un cartel "para que tu operación no se frene" (1,5 s sin voz). Devuelve el tiempo del video original o -1 en el cartel.
  function src(t) { if (!CORR) return t; if (t < 12.5) return t; if (t < 13.86) return 15.98 + (t - 12.5); if (t < 15.36) return -1; return 19.5 + (t - 15.36); }
  var C = { ink: '#ffffff', mut: 'rgba(255,255,255,.7)', dim: 'rgba(255,255,255,.42)', gold: '#ffc83d', gold2: '#ffe08a', red: '#e3262b', bad: '#ff5b57', green: '#34d399', wa: '#25d366', gline: 'rgba(255,200,61,.6)' };
  var P = 'Poppins, Inter, sans-serif', I = 'Inter, sans-serif';
  var SUBS = [
    [2.45, 4.3, '¿Otra vez WhatsApp caído?'], [4.35, 4.95, 'Escuchame,'], [4.95, 5.45, 'y dejás de renegar'], [5.45, 6.35, 'una vez por todas.'],
    [6.4, 7.4, 'Vení que te cuento.'], [7.45, 8.6, 'El WhatsApp "blindado"'], [8.6, 9.6, 'que te quieren vender'],
    [9.85, 10.7, 'no funciona,'], [10.75, 11.5, 'no funcionó,'], [11.55, 12.5, 'nunca va a funcionar.'],
    [12.8, 13.45, 'Nosotros contamos'], [13.45, 14.95, 'con más de 7 años de experiencia'], [14.95, 15.9, 'en el rubro'],
    [15.95, 17.4, CORR ? 'Desarrollamos una metodología' : 'y desarrollamos una metodología'], [17.45, 18.3, 'para que el WhatsApp'], [18.3, 18.95, 'no se nos caiga'], [18.95, 19.5, 'nunca más.'],
    [19.55, 22.25, 'Escribime y te comentamos un poco más.']
  ];
  var KNOCKS = [0.35, 0.52, 0.68, 0.85, 1.02];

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
  function xmark(ctx, x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.fillStyle = 'rgba(255,91,87,.2)'; ctx.beginPath(); ctx.arc(x, y, r * eo5(k), 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.bad; ctx.lineWidth = r * .2; ctx.lineCap = 'round'; var q = r * .38 * eo(p(k, .3, .7)); ctx.beginPath(); ctx.moveTo(x - q, y - q); ctx.lineTo(x + q, y + q); ctx.moveTo(x + q, y - q); ctx.lineTo(x - q, y + q); ctx.stroke(); ctx.restore(); }
  function check(ctx, x, y, r, k) {
    if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x, y, r * eo5(k), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#06210f'; ctx.lineWidth = r * .2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; var q = p(k, .3, .7);
    ctx.beginPath(); ctx.moveTo(x - r * .42, y + r * .02); var mx = x - r * .1, my = y + r * .32; if (q < .4) ctx.lineTo(lerp(x - r * .42, mx, q / .4), lerp(y + r * .02, my, q / .4)); else { ctx.lineTo(mx, my); ctx.lineTo(lerp(mx, x + r * .45, (q - .4) / .6), lerp(my, y - r * .3, (q - .4) / .6)); } ctx.stroke(); ctx.restore();
  }
  function vis(t, a, b, fi, fo) { if (t < a || t > b) return 0; return Math.min(eo(p(t, a, fi || .3)), 1 - eio(p(t, b - (fo || .25), fo || .25))); }
  function face(ctx, x, y, r, k, ring) {
    if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; var s = lerp(.85, 1, eo5(k)); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(255,200,61,.5)'; ctx.shadowBlur = 60; ctx.fillStyle = ring || C.gold; ctx.beginPath(); ctx.arc(0, 0, r + 9, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip(); if (window.IMG) ctx.drawImage(window.IMG, -r, -r, r * 2, r * 2); else { ctx.fillStyle = '#333'; ctx.fillRect(-r, -r, r * 2, r * 2); } ctx.restore(); ctx.restore();
  }
  function wrap(ctx, s, maxw) { var words = s.split(' '), lines = [], cur = ''; words.forEach(function (w) { var t2 = cur ? cur + ' ' + w : w; if (ctx.measureText(t2).width > maxw && cur) { lines.push(cur); cur = w; } else cur = t2; }); if (cur) lines.push(cur); return lines; }
  // teléfono con chats de WhatsApp
  function phone(ctx, x, y, w, h, t, state) {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 70; ctx.shadowOffsetY = 30; ctx.fillStyle = '#0d0f14'; rr(ctx, x, y, w, h, 64); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 4; rr(ctx, x + 2, y + 2, w - 4, h - 4, 62); ctx.stroke();
    ctx.fillStyle = '#000'; rr(ctx, x + w / 2 - 70, y + 22, 140, 34, 17); ctx.fill();
    ctx.fillStyle = '#075e54'; rr(ctx, x + 14, y + 70, w - 28, 96, 18); ctx.fill(); txt(ctx, 'WhatsApp', x + 44, y + 132, { w: 800, s: 38, a: 'left' });
    return { x: x + 24, y: y + 186, w: w - 48 };
  }
  function lineRow(ctx, x, y, w, n, ok, k) {
    ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = 'rgba(255,255,255,.05)'; rr(ctx, x, y, w, 104, 20); ctx.fill();
    ctx.fillStyle = ok ? 'rgba(52,211,153,.2)' : 'rgba(255,91,87,.22)'; ctx.beginPath(); ctx.arc(x + 56, y + 52, 32, 0, Math.PI * 2); ctx.fill();
    txt(ctx, String(n), x + 56, y + 64, { s: 32, c: ok ? C.green : C.bad });
    txt(ctx, 'Línea ' + n, x + 110, y + 46, { w: 700, s: 32, f: I, a: 'left' }); txt(ctx, ok ? 'En línea' : 'Cuenta suspendida', x + 110, y + 84, { w: 600, s: 26, f: I, a: 'left', c: ok ? C.green : C.bad });
    ctx.restore();
  }

  function bg(ctx, t) {
    var bad = t < 12.6 ? 1 : 1 - p(t, 12.6, 1.2);
    ctx.fillStyle = '#121212'; ctx.fillRect(0, 0, W, H);
    var cx = W / 2 + Math.sin(t * .3) * 70, cy = 860;
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 950);
    g.addColorStop(0, 'rgba(' + Math.round(lerp(255, 255, bad)) + ',' + Math.round(lerp(190, 60, bad)) + ',' + Math.round(lerp(40, 60, bad)) + ',.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function post(ctx) { var v = ctx.createRadialGradient(W / 2, H * .45, W * .3, W / 2, H * .45, H * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
  function subs(ctx, t) {
    var cur = null; for (var i = 0; i < SUBS.length; i++) if (t >= SUBS[i][0] && t < SUBS[i][1] + .05) { cur = SUBS[i]; break; } if (!cur) return;
    var k = eo(p(t, cur[0], .15)); font(ctx, 700, 52, I, 0); var lines = wrap(ctx, cur[2], 900), y0 = 1660 - (lines.length - 1) * 34, mw = 0;
    lines.forEach(function (l) { mw = Math.max(mw, ctx.measureText(l).width); });
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(0,0,0,.65)'; rr(ctx, W / 2 - mw / 2 - 30, y0 - 58, mw + 60, lines.length * 68 + 34, 22); ctx.fill();
    lines.forEach(function (l, j) { txt(ctx, l, W / 2, y0 + j * 68 + (1 - k) * 10, { w: 700, s: 52, f: I, sp: 0 }); }); ctx.restore();
  }

  // 1. toc toc (0 – 2,45)
  function knock(ctx, t) {
    var v = vis(t, 0, 2.5, .01); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var pos = [[300, 640, -8], [760, 820, 6], [360, 1030, -4], [700, 1220, 9], [430, 1400, -6]];
    KNOCKS.forEach(function (kt, i) { var k = p(t, kt, .25); if (k <= 0) return; var s = lerp(1.6, 1, eo5(k)); ctx.save(); ctx.translate(pos[i][0], pos[i][1]); ctx.rotate(pos[i][2] * Math.PI / 180); ctx.scale(s, s); txt(ctx, 'TOC', 0, 0, { w: 900, s: 150, c: C.gold, glow: 'rgba(255,200,61,.8)', al: Math.min(1, k * 3) }); ctx.restore(); });
    var kq = eo5(p(t, 1.4, .5)); if (kq > 0) { ctx.save(); ctx.globalAlpha *= kq; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H); txt(ctx, '¿Quién será?', W / 2, 960, { s: 110, al: kq }); ctx.restore(); }
    ctx.restore();
  }

  // 2. ¿otra vez whatsapp caído? (2,45 – 4,35)
  function down(ctx, t) {
    var v = vis(t, 2.45, 4.4); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var gl = t > 3.4 && t < 3.75 ? Math.sin(t * 120) * 14 : 0;
    var k1 = eo5(p(t, 2.5, .45)); txt(ctx, '¿Otra vez', W / 2 + gl, 400 + (1 - k1) * 40, { s: 96, al: k1 });
    var k2 = eo5(p(t, 3.35, .45)); if (k2 > 0) { ctx.save(); ctx.translate(W / 2 + gl, 520); var s = lerp(.6, 1, back(k2)); ctx.scale(s, s); txt(ctx, 'WhatsApp', 0, 0, { s: 120, c: C.wa }); txt(ctx, 'caído?', 0, 120, { s: 130, c: C.bad, glow: 'rgba(255,91,87,.6)' }); ctx.restore(); }
    var kp = eo5(p(t, 2.6, .6)); ctx.save(); ctx.globalAlpha *= kp; ctx.translate(0, (1 - kp) * 120); var a = phone(ctx, 240, 760, 600, 820, t);
    for (var i = 0; i < 4; i++) { var dead = t > 3.0 + i * .25; lineRow(ctx, a.x, a.y + i * 124, a.w, i + 1, !dead, 1); }
    ctx.restore(); ctx.restore();
  }

  // 3. escuchame, dejá de renegar (4,35 – 6,4)
  function listen(ctx, t) {
    var v = vis(t, 4.35, 6.4); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    face(ctx, W / 2, 640, 250, eo5(p(t, 4.38, .5)));
    var k = eo5(p(t, 4.95, .4)); txt(ctx, 'Dejá de renegar', W / 2, 1060 + (1 - k) * 30, { s: 92, al: k });
    var k2 = eo5(p(t, 5.45, .45)); if (k2 > 0) { ctx.save(); ctx.translate(W / 2, 1200); var s = lerp(.6, 1, back(k2)); ctx.scale(s, s); txt(ctx, 'de una vez', 0, 0, { s: 110, c: C.gold, glow: 'rgba(255,200,61,.6)', al: k2 }); txt(ctx, 'por todas', 0, 118, { s: 110, c: C.gold, glow: 'rgba(255,200,61,.6)', al: k2 }); ctx.restore(); }
    ctx.restore();
  }

  // 4. vení que te cuento (6,4 – 7,45)
  function come(ctx, t) {
    var v = vis(t, 6.4, 7.45); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var k = eo5(p(t, 6.42, .45)); ctx.save(); ctx.translate(W / 2, 860); var s = lerp(.5, 1, back(k)); ctx.scale(s, s); txt(ctx, 'Vení', 0, 0, { w: 900, s: 220, c: C.gold, glow: 'rgba(255,200,61,.7)' }); ctx.restore();
    txt(ctx, 'que te cuento', W / 2, 1010, { s: 90, al: eo(p(t, 6.7, .3)) });
    ctx.restore();
  }

  // 5. el whatsapp "blindado" que te quieren vender (7,45 – 9,8)
  function shield(ctx, t) {
    var v = vis(t, 7.45, 9.8); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var k = eo5(p(t, 7.5, .5)); txt(ctx, 'El WhatsApp', W / 2, 420 + (1 - k) * 30, { s: 84, al: k });
    var kb = eo5(p(t, 7.9, .5)); if (kb > 0) { ctx.save(); ctx.translate(W / 2, 560); var s = lerp(.6, 1, back(kb)); ctx.scale(s, s); txt(ctx, '"BLINDADO"', 0, 0, { w: 900, s: 120, c: C.gold, glow: 'rgba(255,200,61,.6)' }); ctx.restore(); }
    var crack = p(t, 9.3, .4), cx = W / 2, cy = 1000;
    var ks = eo5(p(t, 7.7, .6)); ctx.save(); ctx.globalAlpha *= ks; ctx.translate(cx + (crack > 0 && crack < 1 ? Math.sin(t * 100) * 10 : 0), cy); ctx.scale(lerp(.7, 1, ks), lerp(.7, 1, ks));
    function sh() { ctx.beginPath(); ctx.moveTo(0, -260); ctx.bezierCurveTo(120, -200, 200, -210, 230, -200); ctx.bezierCurveTo(240, 40, 150, 200, 0, 280); ctx.bezierCurveTo(-150, 200, -240, 40, -230, -200); ctx.bezierCurveTo(-200, -210, -120, -200, 0, -260); ctx.closePath(); }
    var gg = ctx.createLinearGradient(-230, -260, 230, 280); gg.addColorStop(0, crack > 0 ? '#5a2020' : '#2b5a3a'); gg.addColorStop(1, crack > 0 ? '#2a1010' : '#14321f'); ctx.fillStyle = gg; sh(); ctx.fill(); ctx.strokeStyle = crack > 0 ? C.bad : C.wa; ctx.lineWidth = 10; sh(); ctx.stroke();
    ctx.fillStyle = crack > 0 ? C.bad : C.wa; ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#0b1a10'; ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.fill();
    if (crack > 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.beginPath(); var pts = [[0, -260], [-30, -150], [30, -60], [-20, 40], [40, 140], [0, 280]]; var n = Math.ceil(pts.length * crack); for (var i = 0; i < n; i++) { i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]); } ctx.stroke(); }
    ctx.restore();
    var kt = eo5(p(t, 8.6, .4)); if (kt > 0) { ctx.save(); ctx.globalAlpha *= kt; ctx.translate(800, 760); ctx.rotate(.12); ctx.fillStyle = C.gold; rr(ctx, -130, -46, 260, 92, 14); ctx.fill(); txt(ctx, 'EN VENTA', 0, 16, { w: 900, s: 42, c: '#1a1300' }); ctx.restore(); }
    var ks2 = eio(p(t, 9.35, .35)); if (ks2 > 0) { ctx.strokeStyle = C.bad; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(200, 530); ctx.lineTo(lerp(200, 880, ks2), 530); ctx.stroke(); }
    ctx.restore();
  }

  // 6. no funciona / no funcionó / nunca va a funcionar (9,8 – 12,6)
  var NO = [[9.85, 'No funciona'], [10.75, 'No funcionó'], [11.55, 'Nunca va a funcionar']];
  function nope(ctx, t) {
    var v = vis(t, 9.8, 12.6); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    NO.forEach(function (n, i) { var k = eo5(p(t, n[0], .4)); if (k <= 0) return; var y = 620 + i * 250, sh = t > n[0] + .2 && t < n[0] + .5 ? Math.sin(t * 110) * 8 : 0;
      ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * -120 + sh, 0); gcard(ctx, 90, y, 900, 200, 30, 'rgba(255,91,87,.6)'); xmark(ctx, 190, y + 100, 56, p(t, n[0] + .1, .4)); txt(ctx, n[1], 290, y + 122, { s: i === 2 ? 56 : 72, a: 'left', c: i === 2 ? C.bad : C.ink }); ctx.restore(); });
    ctx.restore();
  }

  // 7. +7 años de experiencia (12,7 – 15,95)
  function exp(ctx, t) {
    var v = vis(t, 12.7, 15.95); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    face(ctx, W / 2, 560, 210, eo5(p(t, 12.75, .5)));
    var k = eo5(p(t, 13.45, .5)); if (k > 0) { ctx.save(); ctx.translate(W / 2, 1060); var s = lerp(.5, 1, back(k)); ctx.scale(s, s); txt(ctx, '+7', 0, 0, { w: 900, s: 260, c: C.gold, glow: 'rgba(255,200,61,.7)' }); ctx.restore(); }
    txt(ctx, 'años de experiencia', W / 2, 1170, { s: 70, al: eo(p(t, 14.0, .4)) });
    var kr = eo5(p(t, 14.95, .45)); if (kr > 0) { ctx.save(); ctx.globalAlpha *= kr; ctx.fillStyle = 'rgba(255,200,61,.14)'; rr(ctx, W / 2 - 220, 1220, 440, 90, 45); ctx.fill(); ctx.strokeStyle = C.gline; ctx.lineWidth = 3; rr(ctx, W / 2 - 220, 1220, 440, 90, 45); ctx.stroke(); txt(ctx, 'en el rubro', W / 2, 1281, { w: 700, s: 46, c: C.gold }); ctx.restore(); }
    ctx.restore();
  }

  // 8. metodología propia (15,95 – 17,45)
  function method(ctx, t) {
    var v = vis(t, 15.95, 17.5); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    txt(ctx, 'Desarrollamos una', W / 2, 460, { w: 700, s: 66, c: C.mut, al: eo(p(t, 16.0, .4)) });
    var k = eo5(p(t, 16.35, .5)); if (k > 0) { ctx.save(); ctx.translate(W / 2, 640); var s = lerp(.6, 1, back(k)); ctx.scale(s, s); txt(ctx, 'METODOLOGÍA', 0, 0, { w: 900, s: 112, c: C.gold, glow: 'rgba(255,200,61,.7)' }); ctx.restore(); }
    var cx = W / 2, cy = 1050; var kn = eio(p(t, 16.5, .8));
    ctx.save(); ctx.globalAlpha *= kn; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(cx, cy, 70, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1a1300'; ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
    for (var i = 0; i < 6; i++) { var an = -Math.PI / 2 + i * Math.PI / 3, r = 280 * kn, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * .8; ctx.strokeStyle = 'rgba(37,211,102,.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = '#123a22'; ctx.beginPath(); ctx.arc(x, y, 52, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = C.wa; ctx.lineWidth = 5; ctx.stroke(); txt(ctx, String(i + 1), x, y + 16, { s: 46, c: C.wa }); }
    ctx.restore();
    if (CORR) { var kb = eo5(p(t, 16.6, .5)); if (kb > 0) { ctx.save(); ctx.globalAlpha *= kb; ctx.fillStyle = 'rgba(255,200,61,.14)'; rr(ctx, W / 2 - 260, 1380, 520, 96, 48); ctx.fill(); ctx.strokeStyle = C.gline; ctx.lineWidth = 3; rr(ctx, W / 2 - 260, 1380, 520, 96, 48); ctx.stroke(); txt(ctx, '+6 años en el rubro', W / 2, 1444, { w: 700, s: 46, c: C.gold }); ctx.restore(); } }
    ctx.restore();
  }

  // 9b. versión corregida: para que tu operación no se frene (cartel, g = 0 a 1,5 s)
  function operation(ctx, g) {
    ctx.save(); ctx.globalAlpha = Math.min(eo(p(g, 0, .25)), 1 - eio(p(g, 1.3, .2)));
    var kp = eo5(p(g, 0, .5)); ctx.save(); ctx.globalAlpha *= kp; ctx.translate(0, (1 - kp) * 100); var a = phone(ctx, 240, 330, 600, 760, g);
    for (var i = 0; i < 4; i++) { lineRow(ctx, a.x, a.y + i * 124, a.w, i + 1, true, eo5(p(g, .05 + i * .08, .35))); check(ctx, a.x + a.w - 52, a.y + i * 124 + 52, 26, p(g, .25 + i * .12, .35)); }
    ctx.restore();
    txt(ctx, 'Para que tu operación', W / 2, 1230, { s: 74, al: eo(p(g, .15, .3)) });
    var k = eo5(p(g, .35, .4)); if (k > 0) { ctx.save(); ctx.translate(W / 2, 1390); var s = lerp(.5, 1, back(k)); ctx.scale(s, s); txt(ctx, 'NO SE FRENE', 0, 0, { w: 900, s: 140, c: C.gold, glow: 'rgba(255,200,61,.7)' }); ctx.restore(); }
    ctx.restore();
    font(ctx, 700, 52, I, 0); var l = 'Para que tu operación no se frene.', mw = ctx.measureText(l).width;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.65)'; rr(ctx, W / 2 - mw / 2 - 30, 1602, mw + 60, 102, 22); ctx.fill(); txt(ctx, l, W / 2, 1670, { w: 700, s: 52, f: I, sp: 0 }); ctx.restore();
  }

  // 9. para que no se caiga nunca más (17,45 – 19,55)
  function never(ctx, t) {
    var v = vis(t, 17.45, 19.6); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    var kp = eo5(p(t, 17.5, .5)); ctx.save(); ctx.globalAlpha *= kp; ctx.translate(0, (1 - kp) * 100); var a = phone(ctx, 240, 360, 600, 820, t);
    for (var i = 0; i < 4; i++) { var ok = t > 17.8 + i * .2; lineRow(ctx, a.x, a.y + i * 124, a.w, i + 1, true, eo5(p(t, 17.6 + i * .12, .4))); check(ctx, a.x + a.w - 52, a.y + i * 124 + 52, 26, p(t, 17.9 + i * .2, .4)); }
    ctx.restore();
    var k = eo5(p(t, 18.95, .4)); if (k > 0) { ctx.save(); ctx.translate(W / 2, 1360); var s = lerp(.5, 1, back(k)); ctx.scale(s, s); txt(ctx, 'NUNCA MÁS', 0, 0, { w: 900, s: 150, c: C.gold, glow: 'rgba(255,200,61,.7)' }); ctx.restore(); }
    ctx.restore();
  }

  // 10. escribime (19,55 – 22,25)
  function cta(ctx, t) {
    var v = vis(t, 19.55, 22.3, .3, .01); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    face(ctx, W / 2, 560, 200, eo5(p(t, 19.6, .5)), C.wa);
    txt(ctx, '¿Querés saber más?', W / 2, 900, { s: 76, al: eo(p(t, 19.9, .4)) });
    var kb = eo5(p(t, 20.1, .5)); if (kb > 0) {
      var bw = 820, bh = 150, by = 980, pulse = 1 + .035 * Math.sin(t * 7), press = t > 21.0 && t < 21.25 ? .95 : 1;
      ctx.save(); ctx.globalAlpha *= kb; ctx.translate(W / 2, by + bh / 2 + (1 - kb) * 40); ctx.scale(pulse * press, pulse * press);
      ctx.shadowColor = 'rgba(37,211,102,.7)'; ctx.shadowBlur = 60; ctx.fillStyle = C.wa; rr(ctx, -bw / 2, -bh / 2, bw, bh, 75); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = '#04210f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(-250, 0, 36, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-276, 26); ctx.lineTo(-286, 44); ctx.lineTo(-264, 36); ctx.stroke();
      txt(ctx, 'ESCRIBIME', 40, 24, { w: 900, s: 72, c: '#04210f', sp: 2 }); ctx.restore();
      var kc = eio(p(t, 20.5, .5)); if (kc > 0) { var cx = lerp(960, 860, kc), cy = lerp(1320, 1075, kc); ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.lineTo(18, 54); ctx.lineTo(30, 82); ctx.lineTo(44, 76); ctx.lineTo(31, 50); ctx.lineTo(53, 48); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
        var rp = p(t, 21.0, .5); if (rp > 0 && rp < 1) { ctx.strokeStyle = 'rgba(255,255,255,' + (1 - rp) + ')'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 24 + rp * 90, 0, Math.PI * 2); ctx.stroke(); } }
      var bob = 12 * Math.sin(t * 7); ctx.save(); ctx.globalAlpha *= kb; ctx.strokeStyle = C.wa; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; [0, 34].forEach(function (o) { ctx.beginPath(); ctx.moveTo(W / 2 - 34, 1190 + o + bob); ctx.lineTo(W / 2, 1224 + o + bob); ctx.lineTo(W / 2 + 34, 1190 + o + bob); ctx.stroke(); }); ctx.restore();
    }
    ctx.restore();
  }

  function draw(ctx, t) {
    if (CORR) { var s0 = src(t); if (s0 < 0) { ctx.save(); bg(ctx, 18); operation(ctx, t - 13.86); post(ctx); ctx.restore(); return; } t = s0; }
    ctx.save(); bg(ctx, t);
    knock(ctx, t); down(ctx, t); listen(ctx, t); come(ctx, t); shield(ctx, t); nope(ctx, t); exp(ctx, t); method(ctx, t); never(ctx, t); cta(ctx, t);
    post(ctx); subs(ctx, t); ctx.restore();
  }
  window.ANIM = { W: W, H: H, DUR: DUR, draw: draw, src: src, faceAt: function (s) { return (s > 4.3 && s < 6.45) || (s > 12.7 && s < 16) || (s > 19.5); } };
})();
