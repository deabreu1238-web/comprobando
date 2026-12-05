// PanelPro Ads · 3 anuncios animados de 15 s · 1080x1920 · variante por window.CUTS ("A", "B" o "C")
// A: WhatsApp frenado · B: la agencia del PDF · C: mensajes baratos. Siempre dice "para dueños de panel".
(function () {
  'use strict';
  var V = window.CUTS || 'A', W = 1080, H = 1920, DUR = 15;
  var C = { bg: '#0E1116', card: '#161B24', ink: '#F2F3F5', mut: 'rgba(242,243,245,.66)', dim: 'rgba(242,243,245,.4)', blue: '#2B4DFF', blue2: '#6E86FF', red: '#FF4D4D', green: '#2FD27A', line: 'rgba(255,255,255,.09)' };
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
  function card(ctx, x, y, w, h, r, edge) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = C.card; rr(ctx, x, y, w, h, r); ctx.fill(); ctx.restore(); ctx.strokeStyle = edge || C.line; ctx.lineWidth = 3; rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r); ctx.stroke(); }
  function vis(t, a, b, fi, fo) { if (t < a || t > b) return 0; return Math.min(eo(p(t, a, fi || .3)), 1 - eio(p(t, b - (fo || .25), fo || .25))); }
  // título en líneas que suben de a una
  function lines(ctx, t, t0, ls, y, s, gap) {
    ls.forEach(function (l, i) { var k = eo5(p(t, t0 + i * .1, .5)), ly = y + i * (gap || s * 1.05); ctx.save(); ctx.beginPath(); ctx.rect(0, ly - s, W, s * 1.25); ctx.clip(); txt(ctx, l[0], W / 2, ly + (1 - k) * s, { s: s, c: l[1] || C.ink }); ctx.restore(); });
  }
  function xmark(ctx, x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.fillStyle = 'rgba(255,77,77,.2)'; ctx.beginPath(); ctx.arc(x, y, r * eo5(k), 0, 7); ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = r * .2; ctx.lineCap = 'round'; var q = r * .38 * eo(p(k, .3, .7)); ctx.beginPath(); ctx.moveTo(x - q, y - q); ctx.lineTo(x + q, y + q); ctx.moveTo(x + q, y - q); ctx.lineTo(x - q, y + q); ctx.stroke(); ctx.restore(); }
  function check(ctx, x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x, y, r * eo5(k), 0, 7); ctx.fill(); ctx.strokeStyle = '#06210f'; ctx.lineWidth = r * .2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; var q = p(k, .3, .7); ctx.beginPath(); ctx.moveTo(x - r * .42, y + r * .02); var mx = x - r * .1, my = y + r * .32; if (q < .4) ctx.lineTo(lerp(x - r * .42, mx, q / .4), lerp(y + r * .02, my, q / .4)); else { ctx.lineTo(mx, my); ctx.lineTo(lerp(mx, x + r * .45, (q - .4) / .6), lerp(my, y - r * .3, (q - .4) / .6)); } ctx.stroke(); ctx.restore(); }
  function shake(t, a, d, amp) { return t > a && t < a + d ? Math.sin(t * 110) * amp * (1 - (t - a) / d) : 0; }

  // ------------------------------------------------ marco fijo: logo + "PARA DUEÑOS DE PANEL" + CTA final
  function bg(ctx, t, hot) {
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    var g = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 1300); g.addColorStop(0, hot ? 'rgba(255,77,77,.22)' : 'rgba(43,77,255,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function frame(ctx, t) {
    // logo
    ctx.save(); var lx = W / 2 - 190; ctx.fillStyle = C.blue; rr(ctx, lx, 120, 78, 78, 20); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(lx + 16, lx ? 120 + 58 : 0); ctx.lineTo(lx + 34, 120 + 36); ctx.lineTo(lx + 47, 120 + 49); ctx.lineTo(lx + 64, 120 + 22); ctx.stroke(); ctx.restore();
    txt(ctx, 'PanelPro Ads', lx + 100, 174, { w: 800, s: 46, f: F, a: 'left' });
    // etiqueta de audiencia, siempre visible
    font(ctx, 800, 34, F, 4); var lab = 'PARA DUEÑOS DE PANEL', tw = ctx.measureText(lab).width, bw = tw + 90, bx = W / 2 - bw / 2, by = 236;
    ctx.fillStyle = 'rgba(43,77,255,.18)'; rr(ctx, bx, by, bw, 74, 37); ctx.fill(); ctx.strokeStyle = 'rgba(110,134,255,.6)'; ctx.lineWidth = 3; rr(ctx, bx, by, bw, 74, 37); ctx.stroke();
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(bx + 38, by + 37, 8 + Math.sin(t * 6) * 1.5, 0, 7); ctx.fill();
    txt(ctx, lab, bx + 60, by + 49, { w: 800, s: 34, f: F, a: 'left', sp: 4 });
  }
  function cta(ctx, t, t0, sub) {
    var k = eo5(p(t, t0, .5)); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= k;
    if (sub) txt(ctx, sub, W / 2, 1420 + (1 - k) * 20, { w: 700, s: 44, f: F, c: C.mut });
    var bw = 820, bh = 150, by = 1480, pulse = 1 + .03 * Math.sin(t * 7);
    ctx.translate(W / 2, by + bh / 2 + (1 - k) * 40); ctx.scale(pulse, pulse);
    ctx.shadowColor = 'rgba(43,77,255,.8)'; ctx.shadowBlur = 60; ctx.fillStyle = C.blue; rr(ctx, -bw / 2, -bh / 2, bw, bh, 75); ctx.fill(); ctx.shadowBlur = 0;
    txt(ctx, 'Escribinos por WhatsApp', -34, 20, { w: 800, s: 54, f: F });
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(326, 0); ctx.lineTo(368, 0); ctx.moveTo(348, -20); ctx.lineTo(370, 0); ctx.lineTo(348, 20); ctx.stroke();
    ctx.restore();
    var bob = 12 * Math.sin(t * 7); ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = C.blue2; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round';[0, 34].forEach(function (o) { ctx.beginPath(); ctx.moveTo(W / 2 - 34, 1670 + o + bob); ctx.lineTo(W / 2, 1704 + o + bob); ctx.lineTo(W / 2 + 34, 1670 + o + bob); ctx.stroke(); }); ctx.restore();
  }

  // ================================================ A · WhatsApp frenado
  function A(ctx, t) {
    bg(ctx, t, t < 8.2);
    // 0–2,6 gancho
    var v1 = vis(t, 0, 2.7, .01); if (v1 > 0) { ctx.save(); ctx.globalAlpha = v1;
      lines(ctx, t, .05, [['Dueño de panel:'], ['lunes, 10:14 AM.', C.mut]], 500, 92);
      var kn = eo5(p(t, .7, .45)), sx = shake(t, .9, .5, 16); if (kn > 0) { ctx.save(); ctx.translate(W / 2 + sx, 800 + (1 - kn) * -160); ctx.globalAlpha *= kn; card(ctx, -440, -110, 880, 220, 36, 'rgba(255,77,77,.7)');
        ctx.fillStyle = '#25d366'; rr(ctx, -400, -66, 132, 132, 30); ctx.fill(); ctx.fillStyle = '#0b2a17'; ctx.beginPath(); ctx.arc(-334, 0, 34, 0, 7); ctx.fill();
        txt(ctx, 'WhatsApp', -236, -18, { w: 800, s: 42, f: F, a: 'left' }); txt(ctx, 'Tu línea dejó de funcionar', -236, 40, { w: 700, s: 38, f: F, a: 'left', c: C.red }); ctx.restore(); }
      var kq = eo5(p(t, 1.5, .5)); if (kq > 0) { ctx.save(); ctx.translate(W / 2, 1180); var s = lerp(.5, 1, back(kq)); ctx.scale(s, s); txt(ctx, 'Otra vez.', 0, 0, { s: 170, c: C.red, glow: 'rgba(255,77,77,.6)' }); ctx.restore(); }
      ctx.restore(); }
    // 2,6–5,3 chats acumulándose
    var v2 = vis(t, 2.6, 5.4); if (v2 > 0) { ctx.save(); ctx.globalAlpha = v2;
      lines(ctx, t, 2.65, [['Los chats se te'], ['acumulan sin respuesta.', C.red]], 470, 78);
      var n = Math.round(lerp(3, 47, eio(p(t, 2.9, 2)))); txt(ctx, String(n), W / 2, 880, { s: 260, c: C.red, glow: 'rgba(255,77,77,.5)' }); txt(ctx, 'chats esperando', W / 2, 960, { w: 700, s: 46, f: F, c: C.mut });
      for (var i = 0; i < 6; i++) { var kb = eo5(p(t, 3.0 + i * .28, .4)); if (kb <= 0) continue; var y = 1040 + i * 92, x = i % 2 ? 300 : 140; ctx.save(); ctx.globalAlpha *= kb * (1 - i * .08); ctx.translate((1 - kb) * 80, 0); ctx.fillStyle = '#1f2a24'; rr(ctx, x, y, 640, 74, 24); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.2)'; rr(ctx, x + 30, y + 22, 300 + (i * 37 % 160), 14, 7); ctx.fill(); rr(ctx, x + 30, y + 44, 180, 12, 6); ctx.fill(); txt(ctx, '✓', x + 600, y + 50, { w: 800, s: 30, f: F, c: C.dim }); ctx.restore(); }
      ctx.restore(); }
    // 5,3–8,2 la plata que se va
    var v3 = vis(t, 5.3, 8.3); if (v3 > 0) { ctx.save(); ctx.globalAlpha = v3;
      lines(ctx, t, 5.35, [['Cada hora frenada'], ['es plata que no entra.', C.red]], 520, 84);
      var m = Math.round(lerp(0, 22500, eio(p(t, 5.7, 2)))); var sx2 = shake(t, 7.6, .4, 10);
      txt(ctx, '-$' + String(m).replace(/\B(?=(\d{3})+(?!\d))/g, '.'), W / 2 + sx2, 900, { s: 190, c: C.red, glow: 'rgba(255,77,77,.5)' });
      txt(ctx, 'y sigue sumando', W / 2, 990, { w: 700, s: 46, f: F, c: C.mut });
      txt(ctx, 'Ejemplo: panel de $180.000 por día, 3 horas frenado.', W / 2, 1200, { w: 600, s: 32, f: F, c: C.dim, al: eo(p(t, 6.2, .4)) });
      ctx.restore(); }
    // 8,2–11,6 la solución
    var v4 = vis(t, 8.2, 11.7); if (v4 > 0) { ctx.save(); ctx.globalAlpha = v4;
      lines(ctx, t, 8.25, [['Armamos la estructura'], ['de respaldo de tu panel.', C.blue2]], 470, 74);
      var L = [['Línea 1', 'Con un problema', C.red], ['Línea 2', 'Sigue recibiendo', C.green], ['Línea 3', 'Lista para entrar', C.blue2]];
      L.forEach(function (l, i) { var k = eo5(p(t, 8.7 + i * .25, .5)); if (k <= 0) return; var y = 640 + i * 200; ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * 100, 0); card(ctx, 120, y, 840, 170, 30, i === 0 ? 'rgba(255,77,77,.5)' : i === 1 ? 'rgba(47,210,122,.55)' : 'rgba(110,134,255,.5)');
        ctx.fillStyle = l[2]; ctx.beginPath(); ctx.arc(210, y + 85, 30, 0, 7); ctx.fill(); txt(ctx, l[0], 270, y + 76, { w: 800, s: 50, f: F, a: 'left' }); txt(ctx, l[1], 270, y + 126, { w: 700, s: 38, f: F, a: 'left', c: l[2] });
        if (i === 1) check(ctx, 880, y + 85, 36, p(t, 9.6, .4)); if (i === 0) xmark(ctx, 880, y + 85, 36, p(t, 9.2, .4)); ctx.restore(); });
      txt(ctx, 'Tu equipo sigue atendiendo.', W / 2, 1330, { s: 66, al: eo(p(t, 10.2, .4)) });
      ctx.restore(); }
    // 11,6–15 cierre
    var v5 = vis(t, 11.6, 15.1, .3, .01); if (v5 > 0) { ctx.save(); ctx.globalAlpha = v5;
      lines(ctx, t, 11.65, [['Que tu panel'], ['no se frene', C.blue2], ['más.']], 640, 130);
      cta(ctx, t, 12.4, 'Respuesta directa, de quien trabaja tu panel.');
      ctx.restore(); }
    frame(ctx, t);
  }

  // ================================================ B · la agencia del PDF
  function B(ctx, t) {
    bg(ctx, t, t < 7.6);
    var v1 = vis(t, 0, 2.6, .01); if (v1 > 0) { ctx.save(); ctx.globalAlpha = v1;
      lines(ctx, t, .05, [['Dueño de panel:'], ['fin de mes.', C.mut]], 500, 92);
      var k = eo5(p(t, .6, .5)); if (k > 0) { ctx.save(); ctx.translate(W / 2, 830 + (1 - k) * -140); ctx.globalAlpha *= k; card(ctx, -440, -120, 880, 240, 36);
        ctx.fillStyle = C.blue; rr(ctx, -400, -70, 140, 140, 30); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; rr(ctx, -364, -36, 68, 50, 6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-364, -32); ctx.lineTo(-330, -4); ctx.lineTo(-296, -32); ctx.stroke();
        txt(ctx, 'Tu agencia', -228, -24, { w: 800, s: 42, f: F, a: 'left' }); txt(ctx, 'Informe_mensual.pdf', -228, 36, { w: 700, s: 38, f: F, a: 'left', c: C.mut }); ctx.restore(); }
      var kq = eo5(p(t, 1.4, .5)); if (kq > 0) { ctx.save(); ctx.translate(W / 2, 1180); var s = lerp(.5, 1, back(kq)); ctx.scale(s, s); txt(ctx, 'Y chau.', 0, 0, { s: 170, c: C.red, glow: 'rgba(255,77,77,.6)' }); ctx.restore(); }
      ctx.restore(); }
    var v2 = vis(t, 2.5, 5.2); if (v2 > 0) { ctx.save(); ctx.globalAlpha = v2;
      var kd = eo5(p(t, 2.55, .6)); ctx.save(); ctx.globalAlpha *= kd; ctx.translate(W / 2, 760 + (1 - kd) * 60); ctx.fillStyle = '#fff'; rr(ctx, -260, -330, 520, 660, 26); ctx.fill();
      ctx.fillStyle = '#e3e7ee'; for (var i = 0; i < 3; i++) { rr(ctx, -210, -260 + i * 200, 420, 150, 14); ctx.fill(); }
      [[-180, 60], [-60, 100], [60, 40], [150, 120]].forEach(function (b2, i) { ctx.fillStyle = '#9aa7c2'; rr(ctx, b2[0], -130 - b2[1], 60, b2[1], 8); ctx.fill(); });
      ctx.strokeStyle = '#9aa7c2'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-190, 90); ctx.lineTo(-60, 30); ctx.lineTo(60, 80); ctx.lineTo(190, 0); ctx.stroke();
      ctx.fillStyle = C.red; rr(ctx, -230, 250, 120, 56, 10); ctx.fill(); txt(ctx, 'PDF', -170, 292, { s: 40, c: '#fff' }); ctx.restore();
      var kq = eo5(p(t, 3.5, .5)); if (kq > 0) { txt(ctx, '¿Qué tocaron en tu cuenta?', W / 2, 1240, { s: 66, al: kq }); txt(ctx, 'Ni idea.', W / 2 + shake(t, 4.2, .4, 12), 1360, { s: 110, c: C.red, al: eo5(p(t, 4.1, .4)), glow: 'rgba(255,77,77,.5)' }); }
      ctx.restore(); }
    var v3 = vis(t, 5.1, 7.7); if (v3 > 0) { ctx.save(); ctx.globalAlpha = v3;
      lines(ctx, t, 5.15, [['Pagás todos los meses'], ['por una caja negra.', C.red]], 500, 82);
      var kb = eo5(p(t, 5.4, .6)); ctx.save(); ctx.globalAlpha *= kb; ctx.translate(W / 2 + shake(t, 6.4, .5, 10), 930); ctx.scale(lerp(.7, 1, kb), lerp(.7, 1, kb));
      ctx.fillStyle = '#05070a'; rr(ctx, -260, -220, 520, 440, 30); ctx.fill(); ctx.strokeStyle = 'rgba(255,77,77,.5)'; ctx.lineWidth = 4; rr(ctx, -260, -220, 520, 440, 30); ctx.stroke();
      ctx.strokeStyle = C.dim; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, -40, 60, Math.PI, 0); ctx.stroke(); ctx.fillStyle = C.dim; rr(ctx, -90, -40, 180, 150, 20); ctx.fill();
      txt(ctx, '?', 0, 80, { s: 120, c: '#05070a' }); ctx.restore();
      ctx.restore(); }
    var v4 = vis(t, 7.6, 11.7); if (v4 > 0) { ctx.save(); ctx.globalAlpha = v4;
      lines(ctx, t, 7.65, [['Con nosotros, el tablero'], ['de tu panel abierto.', C.blue2]], 470, 74);
      card(ctx, 90, 580, 900, 760, 34, 'rgba(110,134,255,.5)');
      txt(ctx, 'Lo que tocamos hoy', 140, 660, { w: 800, s: 44, f: F, a: 'left' }); ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(930, 646, 10 + Math.sin(t * 6) * 2, 0, 7); ctx.fill(); txt(ctx, 'EN VIVO', 910, 660, { w: 800, s: 28, f: F, a: 'right', c: C.green, sp: 2 });
      var LOG = [['09:12', 'Pausamos un anuncio que gastaba de más'], ['11:40', 'Subimos presupuesto al que vende'], ['14:25', 'Nuevo creativo en prueba'], ['17:05', 'Te mandamos los números del día']];
      LOG.forEach(function (l, i) { var k = eo5(p(t, 8.4 + i * .55, .5)); if (k <= 0) return; var y = 720 + i * 150; ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * 60, 0); ctx.fillStyle = 'rgba(255,255,255,.04)'; rr(ctx, 130, y, 820, 124, 22); ctx.fill();
        txt(ctx, l[0], 170, y + 76, { w: 800, s: 38, f: F, a: 'left', c: C.blue2 }); font(ctx, 700, 34, F, 0); txt(ctx, l[1], 300, y + 74, { w: 700, s: 34, f: F, a: 'left' }); ctx.restore(); });
      ctx.restore(); }
    var v5 = vis(t, 11.6, 15.1, .3, .01); if (v5 > 0) { ctx.save(); ctx.globalAlpha = v5;
      lines(ctx, t, 11.65, [['Sabés qué tocamos'], ['en tu panel', C.blue2], ['y por qué.']], 650, 100, 118);
      cta(ctx, t, 12.4, 'Te responde quien trabaja tu panel.');
      ctx.restore(); }
    frame(ctx, t);
  }

  // ================================================ C · mensajes baratos
  function Cc(ctx, t) {
    bg(ctx, t, t > 2.6 && t < 8.4);
    var v1 = vis(t, 0, 5.9, .01); if (v1 > 0) { ctx.save(); ctx.globalAlpha = v1;
      lines(ctx, t, .05, [['Dueño de panel:'], ['tu agencia festeja…', C.mut]], 470, 86);
      var km = eo5(p(t, .5, .5)); ctx.save(); ctx.globalAlpha *= km; card(ctx, 90, 620, 430, 420, 34, 'rgba(47,210,122,.5)'); txt(ctx, 'MENSAJES', 305, 700, { w: 800, s: 30, f: F, c: C.dim, sp: 3 }); txt(ctx, String(Math.round(lerp(0, 1240, eio(p(t, .6, 1.6))))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'), 305, 860, { s: 130, c: C.green }); txt(ctx, 'a $48 cada uno', 305, 950, { w: 700, s: 34, f: F, c: C.green }); ctx.restore();
      if (t > 1 && t < 2.8) for (var i = 0; i < 26; i++) { var a = i * 2.39, sp2 = (t - 1) * (500 + i * 13), cx = 305 + Math.cos(a) * sp2, cy = 760 + Math.sin(a) * sp2 * .7 + (t - 1) * (t - 1) * 300; ctx.fillStyle = [C.green, C.blue2, '#ffd34d'][i % 3]; ctx.globalAlpha = v1 * (1 - p(t, 2.2, .6)); ctx.fillRect(cx, cy, 16, 26); } ctx.globalAlpha = v1;
      var kv = eo5(p(t, 2.6, .5)); if (kv > 0) { ctx.save(); ctx.globalAlpha *= kv; ctx.translate(shake(t, 2.8, .5, 12), 0); card(ctx, 560, 620, 430, 420, 34, 'rgba(255,77,77,.6)'); txt(ctx, 'VENTAS', 775, 700, { w: 800, s: 30, f: F, c: C.dim, sp: 3 }); txt(ctx, '3', 775, 880, { s: 190, c: C.red }); txt(ctx, 'y el margen, abajo', 775, 950, { w: 700, s: 34, f: F, c: C.red }); ctx.restore(); }
      var kc = eo5(p(t, 3.6, .5)); if (kc > 0) { txt(ctx, 'Y la caja de tu panel…', W / 2, 1200, { s: 72, al: kc }); txt(ctx, 'igual que antes.', W / 2, 1300, { s: 72, c: C.red, al: eo5(p(t, 4.1, .4)) }); }
      ctx.restore(); }
    var v2 = vis(t, 5.8, 8.4); if (v2 > 0) { ctx.save(); ctx.globalAlpha = v2;
      var k1 = eo5(p(t, 5.85, .45)); txt(ctx, 'Eso no es', W / 2, 760 + (1 - k1) * 40, { s: 150, al: k1 }); txt(ctx, 'escalar.', W / 2, 920 + (1 - k1) * 40, { s: 150, al: k1 });
      var k2 = eo5(p(t, 6.8, .45)); if (k2 > 0) { ctx.save(); ctx.translate(W / 2 + shake(t, 6.9, .5, 14), 1160); var s = lerp(.5, 1, back(k2)); ctx.scale(s, s); txt(ctx, 'Es gastar.', 0, 0, { s: 190, c: C.red, glow: 'rgba(255,77,77,.6)' }); ctx.restore(); }
      ctx.restore(); }
    var v3 = vis(t, 8.3, 11.7); if (v3 > 0) { ctx.save(); ctx.globalAlpha = v3;
      lines(ctx, t, 8.35, [['Optimizamos tu panel'], ['por ventas, no por curiosos.', C.blue2]], 470, 70);
      var ST = [['ANUNCIO', C.blue2], ['CHAT', C.blue2], ['VENTA', C.green]];
      ST.forEach(function (s2, i) { var k = eo5(p(t, 8.9 + i * .4, .5)); if (k <= 0) return; var y = 620 + i * 240; ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 40); card(ctx, 240, y, 600, 180, 34, i === 2 ? 'rgba(47,210,122,.6)' : 'rgba(110,134,255,.5)'); txt(ctx, s2[0], W / 2, y + 114, { s: 74, c: s2[1] }); ctx.restore();
        if (i < 2) { var ka = eio(p(t, 9.2 + i * .4, .4)); ctx.strokeStyle = C.blue2; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(W / 2, y + 190); ctx.lineTo(W / 2, y + 190 + 40 * ka); ctx.stroke(); } });
      check(ctx, 860, 1190, 44, p(t, 10.3, .4));
      ctx.restore(); }
    var v4 = vis(t, 11.6, 15.1, .3, .01); if (v4 > 0) { ctx.save(); ctx.globalAlpha = v4;
      var k = eo5(p(t, 11.65, .5)); ctx.save(); ctx.globalAlpha *= k; card(ctx, 90, 560, 430, 230, 30); txt(ctx, '6 años', 305, 690, { s: 96, c: C.blue2 }); txt(ctx, 'manejando pauta', 305, 750, { w: 700, s: 32, f: F, c: C.mut }); card(ctx, 560, 560, 430, 230, 30); txt(ctx, '+USD 600k', 775, 690, { s: 84, c: C.blue2 }); txt(ctx, 'invertidos para clientes', 775, 750, { w: 700, s: 30, f: F, c: C.mut }); ctx.restore();
      lines(ctx, t, 11.9, [['Pauta a medida'], ['de tu panel.', C.blue2]], 950, 96);
      cta(ctx, t, 12.5, 'Escribinos y vemos tu caso.');
      ctx.restore(); }
    frame(ctx, t);
  }

  function draw(ctx, t) { ctx.save(); if (V === 'B') B(ctx, t); else if (V === 'C') Cc(ctx, t); else A(ctx, t); ctx.restore(); }
  window.ANIM = { W: W, H: H, DUR: DUR, draw: draw };
})();
