// PanelPro Ads · 3 anuncios de oferta directa · 1080x1920 · 30 fps · variante por window.CUTS ("A", "B", "C")
// Estructura: dolor → lo que te cuesta → oferta concreta → prueba → llamada sin costo + regalo → CTA. Siempre "para dueños de panel".
(function () {
  'use strict';
  var V = window.CUTS || 'A', W = 1080, H = 1920;
  var C = { bg: '#0E1116', card: '#161B24', card2: '#1C2330', ink: '#F2F3F5', mut: 'rgba(242,243,245,.68)', dim: 'rgba(242,243,245,.42)', blue: '#2B4DFF', blue2: '#6E86FF', red: '#FF4D4D', green: '#2FD27A', yellow: '#FFC93D', line: 'rgba(255,255,255,.09)' };
  var D = 'Archivo, sans-serif', F = 'Figtree, sans-serif';
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function p(t, a, d) { return clamp((t - a) / d, 0, 1); }
  function eo(x) { return 1 - Math.pow(1 - x, 3); }
  function eo5(x) { return 1 - Math.pow(1 - x, 5); }
  function eio(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function back(x) { var c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function font(ctx, w, s, f, sp) { ctx.font = w + ' ' + s + 'px ' + (f || D); try { ctx.letterSpacing = (sp != null ? sp : (f === F ? 0 : -s * .035)) + 'px'; } catch (e) {} }
  function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(ctx, s, x, y, o) { o = o || {}; font(ctx, o.w || 900, o.s || 80, o.f, o.sp); ctx.textAlign = o.a || 'center'; ctx.textBaseline = 'alphabetic'; var b = ctx.globalAlpha; ctx.globalAlpha = b * (o.al == null ? 1 : o.al); if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 36; } ctx.fillStyle = o.c || C.ink; ctx.fillText(s, x, y); ctx.shadowBlur = 0; ctx.globalAlpha = b; return ctx.measureText(s).width; }
  function card(ctx, x, y, w, h, r, edge, fill) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = fill || C.card; rr(ctx, x, y, w, h, r); ctx.fill(); ctx.restore(); ctx.strokeStyle = edge || C.line; ctx.lineWidth = 3; rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r); ctx.stroke(); }
  function vis(t, a, b) { if (t < a || t > b) return 0; return Math.min(eo(p(t, a, .3)), 1 - eio(p(t, b - .25, .25))); }
  function lines(ctx, t, t0, ls, y, s, gap) { ls.forEach(function (l, i) { var k = eo5(p(t, t0 + i * .1, .5)), ly = y + i * (gap || s * 1.06); ctx.save(); ctx.beginPath(); ctx.rect(0, ly - s, W, s * 1.28); ctx.clip(); txt(ctx, l[0], W / 2, ly + (1 - k) * s, { s: s, c: l[1] || C.ink }); ctx.restore(); }); }
  function xmark(ctx, x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.fillStyle = 'rgba(255,77,77,.2)'; ctx.beginPath(); ctx.arc(x, y, r * eo5(k), 0, 7); ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = r * .2; ctx.lineCap = 'round'; var q = r * .38 * eo(p(k, .3, .7)); ctx.beginPath(); ctx.moveTo(x - q, y - q); ctx.lineTo(x + q, y + q); ctx.moveTo(x + q, y - q); ctx.lineTo(x - q, y + q); ctx.stroke(); ctx.restore(); }
  function check(ctx, x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x, y, r * eo5(k), 0, 7); ctx.fill(); ctx.strokeStyle = '#06210f'; ctx.lineWidth = r * .2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; var q = p(k, .3, .7); ctx.beginPath(); ctx.moveTo(x - r * .42, y + r * .02); var mx = x - r * .1, my = y + r * .32; if (q < .4) ctx.lineTo(lerp(x - r * .42, mx, q / .4), lerp(y + r * .02, my, q / .4)); else { ctx.lineTo(mx, my); ctx.lineTo(lerp(mx, x + r * .45, (q - .4) / .6), lerp(my, y - r * .3, (q - .4) / .6)); } ctx.stroke(); ctx.restore(); }
  function shake(t, a, d, amp) { return t > a && t < a + d ? Math.sin(t * 110) * amp * (1 - (t - a) / d) : 0; }
  function money(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function pop(ctx, t, t0, s, y, str, col) { var k = eo5(p(t, t0, .45)); if (k <= 0) return; ctx.save(); ctx.translate(W / 2, y); var sc = lerp(.5, 1, back(k)); ctx.scale(sc, sc); ctx.globalAlpha *= k; txt(ctx, str, 0, 0, { s: s, c: col, glow: col === C.red ? 'rgba(255,77,77,.55)' : col === C.green ? 'rgba(47,210,122,.5)' : null }); ctx.restore(); }

  // ---------------------------------------------------------------- marco
  function bg(ctx, hot) { ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H); var g = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 1300); g.addColorStop(0, hot ? 'rgba(255,77,77,.22)' : 'rgba(43,77,255,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  function frame(ctx, t, dur) {
    var lx = W / 2 - 190; ctx.fillStyle = C.blue; rr(ctx, lx, 110, 78, 78, 20); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(lx + 16, 168); ctx.lineTo(lx + 34, 146); ctx.lineTo(lx + 47, 159); ctx.lineTo(lx + 64, 132); ctx.stroke();
    txt(ctx, 'PanelPro Ads', lx + 100, 164, { w: 800, s: 46, f: F, a: 'left' });
    font(ctx, 800, 34, F, 4); var lab = 'PARA DUEÑOS DE PANEL', tw = ctx.measureText(lab).width, bw = tw + 90, bx = W / 2 - bw / 2, by = 222;
    ctx.fillStyle = 'rgba(43,77,255,.18)'; rr(ctx, bx, by, bw, 74, 37); ctx.fill(); ctx.strokeStyle = 'rgba(110,134,255,.6)'; ctx.lineWidth = 3; rr(ctx, bx, by, bw, 74, 37); ctx.stroke();
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(bx + 38, by + 37, 8 + Math.sin(t * 6) * 1.5, 0, 7); ctx.fill(); txt(ctx, lab, bx + 60, by + 49, { w: 800, s: 34, f: F, a: 'left', sp: 4 });
    // barra de progreso fina abajo: retiene la atención
    ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(0, H - 10, W, 10); ctx.fillStyle = C.blue2; ctx.fillRect(0, H - 10, W * t / dur, 10);
  }

  // ---------------------------------------------------------------- piezas de interfaz reales
  function phoneLines(ctx, t, t0, x, y, down) {
    card(ctx, x, y, 820, 640, 50, 'rgba(255,255,255,.14)', '#0b0e13');
    ctx.fillStyle = '#075e54'; rr(ctx, x + 24, y + 24, 772, 96, 22); ctx.fill(); txt(ctx, 'WhatsApp Business', x + 60, y + 86, { w: 800, s: 38, f: F, a: 'left' });
    for (var i = 0; i < 4; i++) { var k = eo5(p(t, t0 + i * .12, .4)); if (k <= 0) continue; var yy = y + 150 + i * 116, dd = down && t > t0 + .6 + i * .35;
      ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = 'rgba(255,255,255,.04)'; rr(ctx, x + 24, yy, 772, 100, 20); ctx.fill();
      ctx.fillStyle = dd ? 'rgba(255,77,77,.22)' : 'rgba(47,210,122,.2)'; ctx.beginPath(); ctx.arc(x + 84, yy + 50, 30, 0, 7); ctx.fill(); txt(ctx, String(i + 1), x + 84, yy + 62, { s: 32, c: dd ? C.red : C.green });
      txt(ctx, 'Línea ' + (i + 1), x + 136, yy + 44, { w: 800, s: 34, f: F, a: 'left' }); txt(ctx, dd ? 'No disponible · chats perdidos' : 'Atendiendo', x + 136, yy + 82, { w: 700, s: 28, f: F, a: 'left', c: dd ? C.red : C.green });
      ctx.restore(); }
  }
  function adsManager(ctx, t, t0, x, y, good) {
    card(ctx, x, y, 920, 700, 30, 'rgba(255,255,255,.14)', '#ffffff');
    ctx.fillStyle = '#f0f2f5'; rr(ctx, x, y, 920, 90, 30); ctx.fill(); ctx.fillRect(x, y + 60, 920, 30);
    txt(ctx, 'Administrador de anuncios', x + 40, y + 60, { w: 800, s: 32, f: F, a: 'left', c: '#1c1e21' });
    var cols = ['Campaña', 'Resultados', 'Costo/result.', 'Gastado'], cx = [x + 40, x + 430, x + 600, x + 790];
    cols.forEach(function (c, i) { txt(ctx, c, cx[i], y + 140, { w: 700, s: 24, f: F, a: i ? 'right' : 'left', c: '#606770' }); });
    cx = [x + 40, x + 520, x + 720, x + 880];
    var rows = good ? [['Captación · Público frío', '182', '$1.140', '$207.480', 1], ['Remarketing 7 días', '96', '$890', '$85.440', 1], ['Escala · Ganadores', '241', '$1.020', '$245.820', 1], ['Prueba creativos', '38', '$1.310', '$49.780', 1]]
      : [['Campaña nueva (copia 4)', '9', '$6.900', '$62.100', 0], ['NO TOCAR', '3', '$11.300', '$33.900', 0], ['Prueba final final', '0', '—', '$28.400', 0], ['Escala?? (2)', '5', '$8.120', '$40.600', 0]];
    rows.forEach(function (r, i) { var k = eo5(p(t, t0 + .2 + i * .15, .4)); if (k <= 0) return; var yy = y + 170 + i * 120; ctx.save(); ctx.globalAlpha *= k;
      ctx.fillStyle = i % 2 ? '#ffffff' : '#f7f8fa'; ctx.fillRect(x + 20, yy, 880, 110);
      ctx.fillStyle = r[4] ? '#31a24c' : '#e41e3f'; ctx.beginPath(); ctx.arc(x + 56, yy + 55, 10, 0, 7); ctx.fill();
      txt(ctx, r[0], x + 80, yy + 66, { w: 700, s: 28, f: F, a: 'left', c: '#1c1e21' });
      txt(ctx, r[1], cx[1], yy + 66, { w: 800, s: 30, f: F, a: 'right', c: '#1c1e21' }); txt(ctx, r[2], cx[2], yy + 66, { w: 800, s: 30, f: F, a: 'right', c: r[4] ? '#1d7a3a' : '#c5162f' }); txt(ctx, r[3], cx[3], yy + 66, { w: 700, s: 28, f: F, a: 'right', c: '#606770' });
      ctx.restore(); });
  }
  function cashDash(ctx, t, t0, x, y) {
    card(ctx, x, y, 920, 560, 34, 'rgba(110,134,255,.5)');
    txt(ctx, 'Dashboard de caja', x + 44, y + 76, { w: 800, s: 40, f: F, a: 'left' }); ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x + 860, y + 62, 10, 0, 7); ctx.fill();
    var K = [['Ingresos', 8420000, C.ink], ['Gastos', 5310000, C.ink], ['Ganancia neta', 3110000, C.green], ['Margen', 36.9, C.green]];
    K.forEach(function (k2, i) { var kk = eio(p(t, t0 + .2, 1.4)), col = i % 2, row = Math.floor(i / 2), xx = x + 40 + col * 430, yy = y + 120 + row * 200;
      ctx.fillStyle = 'rgba(255,255,255,.04)'; rr(ctx, xx, yy, 410, 176, 22); ctx.fill(); txt(ctx, k2[0], xx + 28, yy + 52, { w: 700, s: 28, f: F, a: 'left', c: C.dim });
      txt(ctx, i === 3 ? (k2[1] * kk).toFixed(1).replace('.', ',') + '%' : '$' + money(k2[1] * kk), xx + 28, yy + 132, { s: 62, a: 'left', c: k2[2] }); });
    txt(ctx, 'Ejemplo ilustrativo', x + 880, y + 530, { w: 600, s: 24, f: F, a: 'right', c: C.dim });
  }

  // ---------------------------------------------------------------- escenas comunes
  function offer(ctx, t, a, b, title, items) {
    var v = vis(t, a, b); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    lines(ctx, t, a + .05, title, 430, 72, 78);
    items.forEach(function (it, i) { var t0 = a + .7 + i * .7, k = eo5(p(t, t0, .45)); if (k <= 0) return; var y = 660 + i * 186; ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * 90, 0);
      card(ctx, 80, y, 920, 172, 30, 'rgba(110,134,255,.45)'); check(ctx, 160, y + 86, 40, p(t, t0 + .15, .4));
      txt(ctx, it[0], 230, y + 78, { w: 800, s: 44, f: F, a: 'left' }); txt(ctx, it[1], 230, y + 128, { w: 600, s: 32, f: F, a: 'left', c: C.mut }); ctx.restore(); });
    ctx.restore();
  }
  function proof(ctx, t, a, b) {
    var v = vis(t, a, b); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    lines(ctx, t, a + .05, [['¿Quiénes somos?']], 450, 80);
    [['6 años', 'manejando pauta en Meta'], ['+USD 600k', 'invertidos en pauta para clientes'], ['+50', 'dueños de panel acompañados']].forEach(function (r, i) { var k = eo5(p(t, a + .4 + i * .35, .45)); if (k <= 0) return; var y = 560 + i * 250; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 50);
      card(ctx, 90, y, 900, 220, 34); txt(ctx, r[0], W / 2, y + 120, { s: 108, c: C.blue2 }); txt(ctx, r[1], W / 2, y + 184, { w: 700, s: 36, f: F, c: C.mut }); ctx.restore(); });
    ctx.restore();
  }
  function risk(ctx, t, a, b) {
    var v = vis(t, a, b); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    lines(ctx, t, a + .05, [['Primer paso:'], ['llamada de diagnóstico', C.blue2]], 450, 80);
    var k = eo5(p(t, a + .5, .5)); ctx.save(); ctx.globalAlpha *= k; card(ctx, 90, 610, 900, 330, 36, 'rgba(110,134,255,.6)');
    [['20 minutos'], ['Sin costo'], ['Sin compromiso']].forEach(function (r, i) { var kk = p(t, a + .7 + i * .3, .4); check(ctx, 180, 700 + i * 90, 30, kk); txt(ctx, r[0], 240, 716 + i * 90, { w: 800, s: 46, f: F, a: 'left', al: Math.min(1, kk * 2) }); });
    ctx.restore();
    var kg = eo5(p(t, a + 1.8, .5)); if (kg > 0) { ctx.save(); ctx.globalAlpha *= kg; ctx.translate(0, (1 - kg) * 40); card(ctx, 90, 990, 900, 250, 36, 'rgba(255,201,61,.7)', '#1d1a10');
      ctx.fillStyle = C.yellow; rr(ctx, 130, 1100, 84, 70, 10); ctx.fill(); rr(ctx, 122, 1078, 100, 30, 8); ctx.fill(); ctx.fillStyle = '#1d1a10'; ctx.fillRect(166, 1078, 12, 92); ctx.strokeStyle = C.yellow; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(158, 1066, 16, 11, -.4, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(186, 1066, 16, 11, .4, 0, 7); ctx.stroke(); txt(ctx, 'DE REGALO AL AGENDAR', 250, 1078, { w: 800, s: 30, f: F, a: 'left', c: C.yellow, sp: 3 }); txt(ctx, 'El dashboard de caja', 250, 1142, { w: 800, s: 48, f: F, a: 'left' }); txt(ctx, 'que usan nuestros clientes', 250, 1192, { w: 600, s: 34, f: F, a: 'left', c: C.mut }); ctx.restore(); }
    ctx.restore();
  }
  function cta(ctx, t, a, dur, big) {
    var v = vis(t, a, dur + 1); if (v <= 0) return; ctx.save(); ctx.globalAlpha = v;
    lines(ctx, t, a + .05, big, 560, 104);
    var k = eo5(p(t, a + .6, .5)), bw = 860, bh = 156, by = 1180, pulse = 1 + .03 * Math.sin(t * 7);
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(W / 2, by + bh / 2 + (1 - k) * 40); ctx.scale(pulse, pulse); ctx.shadowColor = 'rgba(43,77,255,.85)'; ctx.shadowBlur = 60; ctx.fillStyle = C.blue; rr(ctx, -bw / 2, -bh / 2, bw, bh, 78); ctx.fill(); ctx.shadowBlur = 0;
    txt(ctx, 'Escribinos por WhatsApp', -34, 20, { w: 800, s: 54, f: F }); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(332, 0); ctx.lineTo(374, 0); ctx.moveTo(354, -20); ctx.lineTo(376, 0); ctx.lineTo(354, 20); ctx.stroke(); ctx.restore();
    txt(ctx, 'Te responde quien va a trabajar tu panel.', W / 2, 1420, { w: 700, s: 40, f: F, c: C.mut, al: eo(p(t, a + 1, .4)) });
    var bob = 12 * Math.sin(t * 7); ctx.globalAlpha *= k; ctx.strokeStyle = C.blue2; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round';[0, 34].forEach(function (o) { ctx.beginPath(); ctx.moveTo(W / 2 - 34, 1490 + o + bob); ctx.lineTo(W / 2, 1524 + o + bob); ctx.lineTo(W / 2 + 34, 1490 + o + bob); ctx.stroke(); });
    ctx.restore();
  }

  // ================================================================ A · WhatsApp caído (28 s)
  function A(ctx, t) {
    var dur = 28; bg(ctx, t < 8.6);
    var v1 = vis(t, 0, 4.3); if (v1 > 0) { ctx.save(); ctx.globalAlpha = v1;
      lines(ctx, t, .05, [['Dueño de panel:'], ['se te cae WhatsApp', C.red], ['y la pauta sigue', C.red], ['gastando.']], 420, 88);
      ctx.save(); ctx.translate(shake(t, 1.6, .6, 12), 0); phoneLines(ctx, t, .9, 130, 830, true); ctx.restore();
      ctx.restore(); }
    var v2 = vis(t, 4.2, 8.7); if (v2 > 0) { ctx.save(); ctx.globalAlpha = v2;
      lines(ctx, t, 4.25, [['La gente escribe…'], ['y nadie contesta.', C.red]], 460, 84);
      var n = Math.round(lerp(4, 63, eio(p(t, 4.6, 2.2)))); txt(ctx, String(n), W / 2, 820, { s: 240, c: C.red, glow: 'rgba(255,77,77,.5)' }); txt(ctx, 'chats sin responder', W / 2, 900, { w: 700, s: 46, f: F, c: C.mut });
      var m = Math.round(lerp(0, 22500, eio(p(t, 5.4, 2.4)))); card(ctx, 140, 990, 800, 260, 34, 'rgba(255,77,77,.6)'); txt(ctx, 'Plata que se te escapa', W / 2, 1060, { w: 700, s: 36, f: F, c: C.mut }); txt(ctx, '-$' + money(m), W / 2 + shake(t, 7.8, .4, 10), 1180, { s: 120, c: C.red });
      txt(ctx, 'Ejemplo: panel de $180.000 por día, 3 horas frenado.', W / 2, 1310, { w: 600, s: 30, f: F, c: C.dim });
      ctx.restore(); }
    offer(ctx, t, 8.6, 15.4, [['Te instalamos la estructura'], ['de WhatsApp de tu panel', C.blue2], ['en 24 a 48 horas.']], [['Líneas de respaldo listas', 'Si una falla, otra sigue recibiendo.'], ['Reparto automático de chats', 'Ninguna línea se satura, nadie espera.'], ['Protocolo para tu equipo', 'Cada operador sabe qué hacer.'], ['Monitoreo todos los días', 'Lo vemos antes de que te frene.']]);
    proof(ctx, t, 15.3, 19.4);
    risk(ctx, t, 19.3, 24.2);
    cta(ctx, t, 24.1, dur, [['Que tu panel'], ['no se frene.', C.blue2]]);
    frame(ctx, t, dur);
  }

  // ================================================================ B · Pauta / agencia (28 s)
  function B(ctx, t) {
    var dur = 28; bg(ctx, t < 8.6);
    var v1 = vis(t, 0, 4.4); if (v1 > 0) { ctx.save(); ctx.globalAlpha = v1;
      lines(ctx, t, .05, [['Dueño de panel:'], ['pagás la agencia', C.red], ['y no sabés qué toca', C.red], ['en tu cuenta.']], 420, 88);
      ctx.save(); ctx.translate(shake(t, 2.2, .5, 10), 0); adsManager(ctx, t, .9, 80, 820, false); ctx.restore();
      ctx.restore(); }
    var v2 = vis(t, 4.3, 8.7); if (v2 > 0) { ctx.save(); ctx.globalAlpha = v2;
      lines(ctx, t, 4.35, [['Subís el presupuesto,'], ['el costo por venta se dispara', C.red], ['y el margen desaparece.', C.red]], 450, 70);
      var k = eio(p(t, 4.8, 2.5)); card(ctx, 90, 700, 900, 560, 34);
      ctx.save(); ctx.beginPath(); ctx.rect(120, 720, 840, 520); ctx.clip();
      ctx.strokeStyle = C.blue2; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); for (var i = 0; i <= 40 * k; i++) { var f = i / 40, xx = 140 + f * 800, yy = 1180 - f * f * 380; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
      ctx.strokeStyle = C.red; ctx.beginPath(); for (var j = 0; j <= 40 * k; j++) { var f2 = j / 40, x2 = 140 + f2 * 800, y2 = 820 + f2 * f2 * 360; j ? ctx.lineTo(x2, y2) : ctx.moveTo(x2, y2); } ctx.stroke(); ctx.restore();
      txt(ctx, 'Lo que gastás', 160, 1230, { w: 800, s: 32, f: F, a: 'left', c: C.blue2 }); txt(ctx, 'Lo que te queda', 940, 1230, { w: 800, s: 32, f: F, a: 'right', c: C.red });
      ctx.restore(); }
    offer(ctx, t, 8.6, 15.4, [['Manejamos la pauta'], ['de tu panel en Meta,', C.blue2], ['a la vista.']], [['Acceso total a tu cuenta', 'Ves cada cambio en tu administrador.'], ['Optimizamos por ventas', 'No por mensajes baratos que no compran.'], ['Creativos que se testean', 'Escalamos el que vende, cortamos el resto.'], ['Números claros cada semana', 'Gasto, ventas y costo por venta.']]);
    var v3 = vis(t, 15.3, 18.5); if (v3 > 0) { ctx.save(); ctx.globalAlpha = v3; lines(ctx, t, 15.35, [['Así se ve tu cuenta'], ['cuando está ordenada.', C.green]], 450, 76); adsManager(ctx, t, 15.6, 80, 620, true); txt(ctx, 'Ejemplo ilustrativo', W / 2, 1380, { w: 600, s: 28, f: F, c: C.dim }); ctx.restore(); }
    proof(ctx, t, 18.4, 21.6);
    risk(ctx, t, 21.5, 25.4);
    cta(ctx, t, 25.3, dur, [['Tu pauta,'], ['en buenas manos.', C.blue2]]);
    frame(ctx, t, dur);
  }

  // ================================================================ C · Oferta completa (30 s)
  function Cc(ctx, t) {
    var dur = 30; bg(ctx, t < 7.4);
    var v1 = vis(t, 0, 7.5); if (v1 > 0) { ctx.save(); ctx.globalAlpha = v1;
      lines(ctx, t, .05, [['Dueño de panel:'], ['¿cuántos de estos', C.red], ['te pasan hoy?', C.red]], 420, 92);
      [['Líneas de WhatsApp que se caen'], ['Pauta que no rinde lo que gastás'], ['Mensajes baratos que no compran'], ['No sabés cuánto ganás de verdad']].forEach(function (r, i) { var t0 = 1.1 + i * 1.25, k = eo5(p(t, t0, .45)); if (k <= 0) return; var y = 700 + i * 180; ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * -90 + shake(t, t0 + .2, .4, 8), 0);
        card(ctx, 80, y, 920, 150, 30, 'rgba(255,77,77,.55)'); xmark(ctx, 160, y + 75, 40, p(t, t0 + .1, .4)); txt(ctx, r[0], 230, y + 90, { w: 800, s: 42, f: F, a: 'left' }); ctx.restore(); });
      ctx.restore(); }
    offer(ctx, t, 7.4, 14.2, [['En PanelPro Ads'], ['te resolvemos todo', C.blue2], ['en un solo lugar.']], [['Estructura de WhatsApp', 'Instalada en 24 a 48 horas.'], ['Pauta en Meta a medida', 'Optimizada por ventas, a la vista.'], ['Dashboard de caja', 'Ingresos, gastos y margen, día por día.'], ['Respuesta directa', 'Hablás con quien trabaja tu panel.']]);
    var v2 = vis(t, 14.1, 17.6); if (v2 > 0) { ctx.save(); ctx.globalAlpha = v2; lines(ctx, t, 14.15, [['Sabés cuánto gana'], ['tu panel, día por día.', C.green]], 450, 80); cashDash(ctx, t, 14.5, 80, 640); ctx.restore(); }
    var v3 = vis(t, 17.5, 21.6); if (v3 > 0) { ctx.save(); ctx.globalAlpha = v3; lines(ctx, t, 17.55, [['Cómo arrancamos']], 450, 84);
      [['HOY', 'Llamada de diagnóstico'], ['24–48 H', 'Instalamos todo en tu panel'], ['SEMANA 1', 'Primeros números sobre la mesa']].forEach(function (r, i) { var k = eo5(p(t, 18 + i * .55, .45)); if (k <= 0) return; var y = 560 + i * 260; ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * 80, 0);
        ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(170, y + 100, 46, 0, 7); ctx.fill(); txt(ctx, String(i + 1), 170, y + 118, { s: 50 });
        if (i < 2) { ctx.strokeStyle = 'rgba(110,134,255,.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(170, y + 150); ctx.lineTo(170, y + 310); ctx.stroke(); }
        txt(ctx, r[0], 250, y + 82, { w: 800, s: 34, f: F, a: 'left', c: C.blue2, sp: 2 }); txt(ctx, r[1], 250, y + 140, { w: 800, s: 48, f: F, a: 'left' }); ctx.restore(); });
      ctx.restore(); }
    proof(ctx, t, 21.5, 24.4);
    risk(ctx, t, 24.3, 27.6);
    cta(ctx, t, 27.5, dur, [['Escalá tu panel'], ['con números claros.', C.blue2]]);
    frame(ctx, t, dur);
  }

  function draw(ctx, t) { ctx.save(); if (V === 'B') B(ctx, t); else if (V === 'C') Cc(ctx, t); else A(ctx, t); ctx.restore(); }
  window.ANIM = { W: W, H: H, DUR: V === 'C' ? 30 : 28, draw: draw };
})();
