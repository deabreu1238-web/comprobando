// PanelPro Ads · 6 anuncios de renovación · 1080x1920 · variante por window.CUTS (J, K, L, M, N, O). Siempre "para dueños de panel".
(function () {
  'use strict';
  var V = window.CUTS || 'J', W = 1080, H = 1920, M = 84;
  var K = { black: '#0B0D11', white: '#F4F4F1', blue: '#2B4DFF', red: '#E8362F', ink: '#0B0D11', paper: '#F4F4F1', green: '#1FAF5B', gray: '#8A9099' };
  var D = 'Archivo, sans-serif', F = 'Figtree, sans-serif';
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function p(t, a, d) { return clamp((t - a) / d, 0, 1); }
  function eo(x) { return 1 - Math.pow(1 - x, 3); }
  function eo5(x) { return 1 - Math.pow(1 - x, 5); }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function font(ctx, w, s, f, sp) { ctx.font = w + ' ' + s + 'px ' + (f || D); try { ctx.letterSpacing = (sp != null ? sp : (f === F ? 0 : -s * .045)) + 'px'; } catch (e) {} }
  function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function T(ctx, s, x, y, o) { o = o || {}; font(ctx, o.w || 900, o.s || 80, o.f, o.sp); ctx.textAlign = o.a || 'left'; ctx.textBaseline = 'alphabetic'; var b = ctx.globalAlpha; ctx.globalAlpha = b * (o.al == null ? 1 : o.al); ctx.fillStyle = o.c || K.white; ctx.fillText(s, x, y); ctx.globalAlpha = b; return ctx.measureText(s).width; }
  function fit(ctx, s, maxw, w0, f) { font(ctx, 900, w0, f); var w = ctx.measureText(s).width; return w > maxw ? Math.floor(w0 * maxw / w) : w0; }
  function money(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  // golpe de entrada de cada escena (sin fundidos)
  function scene(ctx, t, a, b, bgc, fn) {
    if (t < a || t >= b) return false;
    var lt = t - a, k = eo(p(lt, 0, .28)), s = lerp(1.05, 1, k);
    ctx.save(); PRE.bg(ctx, bgc, t);
    ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2); PRE.push(ctx, lt, b - a, .035);
    fn(lt, b - a); ctx.restore(); return true;
  }
  // texto que entra palabra por palabra, alineado a la izquierda, con renglones largos
  function slam(ctx, lt, t0, rows, x, y, size, col, lh, step) {
    rows.forEach(function (r) { var s2 = typeof r === 'string' ? r : r[0]; font(ctx, 900, size); var w = ctx.measureText(s2).width; if (x + w > W - M + 4) size = Math.floor(size * (W - M - x) / w); });
    var i = 0; rows.forEach(function (r, ri) { var cx = x, yy = y + ri * size * (lh || 1.02); var words = (typeof r === 'string' ? r : r[0]).split(' '), rc = typeof r === 'string' ? col : r[1];
      words.forEach(function (w) { var k = p(lt, t0 + i * (step || .09), .18); i++; if (k <= 0) return; font(ctx, 900, size); var ww = ctx.measureText(w + ' ').width;
        ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2.5); ctx.translate(cx, yy); var sc = lerp(1.25, 1, eo5(k)); ctx.scale(sc, sc); T(ctx, w, 0, 0, { s: size, c: rc }); ctx.restore(); cx += ww; }); });
  }
  function header(ctx, t, dark, dur) {
    var c = dark ? K.white : K.ink;
    ctx.fillStyle = dark ? K.blue : K.blue; rr(ctx, M, 96, 64, 64, 16); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(M + 13, 144); ctx.lineTo(M + 28, 126); ctx.lineTo(M + 39, 137); ctx.lineTo(M + 52, 115); ctx.stroke();
    T(ctx, 'PanelPro Ads', M + 84, 141, { w: 800, s: 38, f: F, c: c });
    font(ctx, 800, 28, F, 4); var lab = 'PARA DUEÑOS DE PANEL', tw = ctx.measureText(lab).width;
    ctx.fillStyle = dark ? 'rgba(255,255,255,.12)' : 'rgba(11,13,17,.08)'; rr(ctx, W - M - tw - 48, 100, tw + 48, 58, 29); ctx.fill();
    T(ctx, lab, W - M - tw - 24, 139, { w: 800, s: 28, f: F, c: c, sp: 4 });
    ctx.fillStyle = dark ? 'rgba(255,255,255,.15)' : 'rgba(0,0,0,.1)'; ctx.fillRect(0, H - 8, W, 8); ctx.fillStyle = dark ? K.white : K.blue; ctx.fillRect(0, H - 8, W * t / dur, 8);
  }
  function button(ctx, lt, t0, y, dark, label) {
    var k = eo5(p(lt, t0, .4)); if (k <= 0) return; var bw = W - M * 2, bh = 150;
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 40); ctx.fillStyle = dark ? K.white : K.blue; rr(ctx, M, y, bw, bh, 22); ctx.fill();
    T(ctx, label || 'Escribinos por WhatsApp', M + 56, y + 96, { w: 800, s: 52, f: F, c: dark ? K.ink : K.white });
    ctx.strokeStyle = dark ? K.ink : K.white; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; var ax = M + bw - 80, ay = y + bh / 2, nud = 8 * Math.sin(lt * 7);
    ctx.beginPath(); ctx.moveTo(ax - 44 + nud, ay); ctx.lineTo(ax + nud, ay); ctx.moveTo(ax - 20 + nud, ay - 24); ctx.lineTo(ax + 4 + nud, ay); ctx.lineTo(ax - 20 + nud, ay + 24); ctx.stroke(); ctx.restore();
  }
  function rule(ctx, lt, t0, y, col) { var k = eo(p(lt, t0, .35)); ctx.fillStyle = col; ctx.fillRect(M, y, (W - M * 2) * k, 4); }
  // lista numerada sin tarjetas: número grande y renglón
  function numbered(ctx, lt, t0, items, y0, col, sub, gap) {
    items.forEach(function (it, i) { var a = t0 + i * (gap || .9), k = eo5(p(lt, a, .35)); if (k <= 0) return; var y = y0 + i * 250;
      rule(ctx, lt, a, y, sub); ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.translate((1 - k) * 60, 0);
      T(ctx, '0' + (i + 1), M, y + 120, { s: 92, c: sub }); var s = fit(ctx, it[0], W - M * 2 - 190, 64);
      T(ctx, it[0], M + 190, y + 100, { s: s, c: col }); T(ctx, it[1], M + 190, y + 160, { w: 600, s: 36, f: F, c: sub }); ctx.restore(); });
  }

  // ---------------------------------------------------- interfaces
  function lockscreen(ctx, lt, notes, clock, day) {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2338'); g.addColorStop(1, '#07090d'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    T(ctx, day || 'lunes 8 de diciembre', W / 2, 360, { w: 700, s: 40, f: F, a: 'center', c: 'rgba(255,255,255,.85)' });
    T(ctx, clock || '10:14', W / 2, 560, { w: 800, s: 220, f: F, a: 'center', c: '#fff', sp: -6 });
    notes.forEach(function (n, i) { var k = eo5(p(lt, n[0], .35)); if (k <= 0) return; var y = 700 + i * 196, shake = lt > n[0] && lt < n[0] + .25 ? Math.sin(lt * 120) * 6 : 0;
      ctx.save(); ctx.globalAlpha *= k; ctx.translate(shake, (1 - k) * -60); ctx.fillStyle = 'rgba(245,245,245,.9)'; rr(ctx, 50, y, W - 100, 176, 40); ctx.fill();
      ctx.fillStyle = '#25d366'; rr(ctx, 84, y + 40, 96, 96, 22); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(132, y + 88, 30, 0, 7); ctx.fill(); ctx.fillStyle = '#25d366'; ctx.beginPath(); ctx.arc(132, y + 88, 22, 0, 7); ctx.fill();
      T(ctx, n[1], 210, y + 76, { w: 800, s: 34, f: F, c: '#111' }); T(ctx, n[2], 210, y + 128, { w: 600, s: 34, f: F, c: n[3] || '#333' }); T(ctx, n[4] || 'ahora', W - 90, y + 76, { w: 600, s: 28, f: F, a: 'right', c: '#777' }); ctx.restore(); });
  }
  function waChat(ctx, lt, msgs) {
    ctx.fillStyle = '#efeae2'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f0f2f5'; ctx.fillRect(0, 0, W, 300); ctx.fillStyle = '#d1d7db'; ctx.fillRect(0, 300, W, 2);
    ctx.fillStyle = '#c4cbd2'; ctx.beginPath(); ctx.arc(150, 240, 44, 0, 7); ctx.fill(); T(ctx, 'Cliente nuevo', 220, 232, { w: 800, s: 40, f: F, c: '#111' }); T(ctx, 'en línea', 220, 274, { w: 600, s: 28, f: F, c: '#667781' });
    msgs.forEach(function (m, i) { var k = eo5(p(lt, m[0], .3)); if (k <= 0) return; var y = 360 + i * 170; font(ctx, 500, 44, F, 0); var tw = ctx.measureText(m[1]).width, bw = Math.min(tw + 190, W - 200);
      ctx.save(); ctx.globalAlpha *= k; ctx.translate(0, (1 - k) * 30); ctx.fillStyle = '#ffffff'; rr(ctx, 70, y, bw, 130, 26); ctx.fill();
      T(ctx, m[1], 110, y + 78, { w: 500, s: 44, f: F, c: '#111' }); T(ctx, m[2], 70 + bw - 30, y + 108, { w: 500, s: 26, f: F, a: 'right', c: '#667781' }); ctx.restore(); });
    ctx.fillStyle = '#f0f2f5'; ctx.fillRect(0, H - 220, W, 220); ctx.fillStyle = '#fff'; rr(ctx, 60, H - 180, W - 240, 100, 50); ctx.fill(); T(ctx, 'Mensaje', 120, H - 116, { w: 500, s: 38, f: F, c: '#8696a0' });
  }
  function adsTable(ctx, lt, t0, y, rows) {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, y, W, 120 + rows.length * 130); ctx.fillStyle = '#f0f2f5'; ctx.fillRect(0, y, W, 90);
    T(ctx, 'Administrador de anuncios', M, y + 60, { w: 800, s: 34, f: F, c: '#1c1e21' });
    ['Campaña', 'Result.', 'Costo/result.'].forEach(function (c, i) { T(ctx, c, [M, 690, W - M][i], y + 130, { w: 700, s: 26, f: F, a: i ? 'right' : 'left', c: '#606770' }); });
    rows.forEach(function (r, i) { var k = eo5(p(lt, t0 + i * .18, .3)); if (k <= 0) return; var yy = y + 160 + i * 130; ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = i % 2 ? '#fff' : '#f7f8fa'; ctx.fillRect(0, yy, W, 120);
      ctx.fillStyle = r[3] ? '#31a24c' : '#e41e3f'; ctx.beginPath(); ctx.arc(M + 10, yy + 60, 11, 0, 7); ctx.fill(); T(ctx, r[0], M + 40, yy + 72, { w: 700, s: 32, f: F, c: '#1c1e21' });
      T(ctx, r[1], 690, yy + 72, { w: 800, s: 34, f: F, a: 'right', c: '#1c1e21' }); T(ctx, r[2], W - M, yy + 72, { w: 800, s: 34, f: F, a: 'right', c: r[3] ? '#1d7a3a' : '#c5162f' }); ctx.restore(); });
  }

  // ---------------------------------------------------- bloques de cierre compartidos
  var OFFER = [['Estructura de WhatsApp', 'Instalada en 24 a 48 horas.'], ['Pauta en Meta a medida', 'Optimizada por ventas, no por mensajes.'], ['Ves cada cambio', 'En tu propio administrador de anuncios.'], ['Dashboard de caja', 'Cuánto gana tu panel, día por día.']];
  function sOffer(ctx, lt, title) { slam(ctx, lt, .05, title, M, 420, 92, K.white); numbered(ctx, lt, .9, OFFER, 700, K.white, 'rgba(255,255,255,.62)', .75); }
  function sProof(ctx, lt) {
    T(ctx, 'QUIÉNES TE VAN A LABURAR EL PANEL', M, 380, { w: 800, s: 32, f: F, c: K.gray, sp: 3, al: eo(p(lt, 0, .3)) });
    [['6 años', 'manejando pauta en Meta.'], ['+USD 600k', 'invertidos en pauta para clientes.'], ['+50', 'dueños de panel acompañados.']].forEach(function (r, i) { var a = .25 + i * .5, k = eo5(p(lt, a, .35)); if (k <= 0) return; var y = 470 + i * 400;
      rule(ctx, lt, a, y, K.ink); ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); T(ctx, r[0], M - 6, y + 230, { s: fit(ctx, r[0], W - M * 2, 230), c: K.ink }); T(ctx, r[1], M, y + 310, { w: 700, s: 44, f: F, c: '#444' }); ctx.restore(); });
  }
  function sCta(ctx, lt, title) {
    slam(ctx, lt, .05, title, M, 440, 112, K.ink);
    T(ctx, 'Primero, una llamada de diagnóstico:', M, 900, { w: 800, s: 44, f: F, c: K.ink, al: eo(p(lt, .8, .3)) });
    ['20 minutos.', 'Sin costo.', 'Sin compromiso.'].forEach(function (s, i) { T(ctx, s, M, 990 + i * 70, { w: 800, s: 52, f: F, c: K.blue, al: eo(p(lt, 1.1 + i * .25, .25)) }); });
    var kg = eo(p(lt, 2, .3)); ctx.save(); ctx.globalAlpha *= kg; ctx.fillStyle = K.ink; ctx.fillRect(M, 1230, W - M * 2, 3); T(ctx, 'De regalo al agendar: el dashboard de caja de tu panel.', M, 1300, { w: 700, s: 36, f: F, c: '#333' }); ctx.restore();
    button(ctx, lt, 2.4, 1420, false);
  }

  // ---------------------------------------------------- piezas nuevas de la renovación
  function stamp(ctx, lt, t0, y, l1, l2, rot) {
    var k = eo5(p(lt, t0, .3)); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.translate(W / 2, y); ctx.rotate(rot || -.06); var s = lerp(1.5, 1, k); ctx.scale(s, s);
    var w = l2 ? 860 : 780, h = l2 ? 210 : 180; ctx.fillStyle = 'rgba(232,54,47,.12)'; rr(ctx, -w / 2, -h / 2, w, h, 20); ctx.fill(); ctx.strokeStyle = K.red; ctx.lineWidth = 12; rr(ctx, -w / 2, -h / 2, w, h, 20); ctx.stroke();
    var s1 = fit(ctx, l1, w - 80, 88); T(ctx, l1, 0, l2 ? -6 : 32, { s: s1, a: 'center', c: K.red }); if (l2) T(ctx, l2, 0, 68, { w: 800, s: 46, f: F, a: 'center', c: K.red }); ctx.restore();
  }
  function growth(ctx, lt, x, y, w, h) {
    var vals = [.16, .24, .31, .4, .49, .57, .63, .655, .645, .66], n = vals.length, gap = 18, bw = (w - gap * (n - 1)) / n, cap = .68;
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x, y + h, w, 3);
    vals.forEach(function (v, i) { var k = eo5(p(lt, .15 + i * .13, .4)); if (k <= 0) return; var bh = h * v * k, flat = i >= 7; ctx.fillStyle = flat ? '#3a3f4a' : K.blue; rr(ctx, x + i * (bw + gap), y + h - bh, bw, bh, 10); ctx.fill(); });
    var kc = eo(p(lt, 1.7, .5)); if (kc > 0) { var cy = y + h * (1 - cap); ctx.save(); ctx.strokeStyle = K.red; ctx.lineWidth = 7; ctx.setLineDash([26, 16]); ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + w * kc, cy); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha *= kc; ctx.fillStyle = K.red; rr(ctx, x, cy - 96, 210, 72, 14); ctx.fill(); T(ctx, 'TECHO', x + 105, cy - 40, { s: 50, a: 'center', c: K.white }); ctx.restore(); }
  }
  function checklist(ctx, lt, t0, qs, y0, gap) {
    qs.forEach(function (q, i) { var a = t0 + i * gap, k = eo5(p(lt, a, .35)); if (k <= 0) return; var y = y0 + i * 250;
      rule(ctx, lt, a, y, 'rgba(255,255,255,.22)'); ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2); ctx.translate((1 - k) * 60, 0);
      var s = fit(ctx, q[0], W - M * 2 - 230, 58); T(ctx, q[0], M, y + 100, { s: s, c: K.white }); T(ctx, q[1], M, y + 160, { w: 600, s: 36, f: F, c: K.gray }); ctx.restore();
      var kn = eo5(p(lt, a + .75, .25)); if (kn > 0) { ctx.save(); ctx.translate(W - M - 90, y + 110); var sc = lerp(1.6, 1, kn); ctx.scale(sc, sc); ctx.globalAlpha *= kn; ctx.fillStyle = K.red; rr(ctx, -90, -62, 180, 124, 18); ctx.fill(); T(ctx, 'NO', 0, 32, { s: 84, a: 'center', c: K.white }); ctx.restore(); } });
  }
  function steps(ctx, lt) {
    T(ctx, 'ASÍ ARRANCAMOS', M, 420, { w: 800, s: 34, f: F, c: K.gray, sp: 3 });
    [['Hoy', 'Llamada de diagnóstico.'], ['24–48 h', 'Estructura instalada.'], ['Semana 1', 'Escalamos la pauta.']].forEach(function (r, i) { var a = .2 + i * .55, k = eo5(p(lt, a, .3)); if (k <= 0) return; var y = 500 + i * 330; rule(ctx, lt, a, y, 'rgba(255,255,255,.25)'); ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2);
      T(ctx, r[0], M - 4, y + 180, { s: 150, c: K.white }); T(ctx, r[1], M, y + 260, { w: 700, s: 44, f: F, c: K.gray }); ctx.restore(); });
  }
  var OFFER2 = [['Líneas de respaldo', 'Si una se cae, otra sigue atendiendo.'], ['Derivación automática', 'Los chats nuevos van a la línea activa.'], ['Pauta por ventas', 'No por mensajes baratos que no compran.'], ['Monitoreo todos los días', 'Lo vemos antes de que te frene.']];
  function sOffer2(ctx, lt, title) { slam(ctx, lt, .05, title, M, 420, 92, K.white); numbered(ctx, lt, .9, OFFER2, 700, K.white, 'rgba(255,255,255,.62)', .75); }

  // ==================================================== J · Estructura para escalar tu panel (24 s)
  function Jj(ctx, t) {
    var dur = 24, dark = true;
    if (scene(ctx, t, 0, 3.4, K.black, function (lt) { slam(ctx, lt, .05, ['Dueño de panel:', ['¿querés escalar?', K.blue]], M - 6, 820, 130, K.white, 1.05, .12); T(ctx, 'Escuchá esto antes de meterle más pauta.', M, 1240, { w: 700, s: 44, f: F, c: K.gray, al: eo(p(lt, 1.1, .3)) }); })) dark = true;
    if (scene(ctx, t, 3.4, 8.4, '#101318', function (lt) { PRE.phone(ctx, lt, function (x) { lockscreen(x, lt, [[.3, 'WhatsApp Business', 'Línea 1 desconectada.', '#c5162f'], [1, 'WhatsApp Business', 'Tenés 47 mensajes sin leer.'], [1.7, 'WhatsApp Business', 'Línea 2 desconectada.', '#c5162f'], [2.4, 'Meta Ads', 'Tu campaña sigue activa.']]); }); stamp(ctx, lt, 3.3, 1240, 'MÁS PAUTA', 'más chats perdidos'); })) dark = true;
    if (scene(ctx, t, 8.4, 11.6, K.red, function (lt) { slam(ctx, lt, .05, ['Sin estructura,', 'escalar es', ['tirar plata.', K.ink]], M - 6, 760, 170, K.white, 1, .14); })) dark = true;
    if (scene(ctx, t, 11.6, 18.6, K.blue, function (lt) { sOffer2(ctx, lt, ['Estructura para', 'escalar tu panel.']); })) dark = true;
    if (scene(ctx, t, 18.6, 24.01, K.white, function (lt) { sCta(ctx, lt, ['Estructura para', ['escalar tu panel.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  // ==================================================== K · Escalá la facturación de tu panel (25 s)
  function Kk(ctx, t) {
    var dur = 25, dark = true;
    if (scene(ctx, t, 0, 4.8, K.black, function (lt) { T(ctx, 'FACTURACIÓN DE TU PANEL', M, 400, { w: 800, s: 34, f: F, c: K.gray, sp: 3 }); growth(ctx, lt, M, 520, W - M * 2, 760); slam(ctx, lt, 2.6, [['¿Te estancaste?', K.white]], M - 6, 1500, 130, K.white, 1, .14); })) dark = true;
    if (scene(ctx, t, 4.8, 8.4, K.white, function (lt) { slam(ctx, lt, .05, ['El techo', 'no es la pauta.'], M - 6, 720, 170, K.ink, 1, .12); slam(ctx, lt, 1.3, [['Es tu WhatsApp.', K.red]], M - 6, 1160, 140, K.red, 1, .14); })) dark = false;
    if (scene(ctx, t, 8.4, 11.4, K.black, function (lt) { slam(ctx, lt, .05, ['Una sola línea', ['no aguanta', K.red], ['escalar.', K.red]], M - 6, 760, 160, K.white, 1.02, .14); })) dark = true;
    if (scene(ctx, t, 11.4, 18.4, K.blue, function (lt) { sOffer2(ctx, lt, ['Escalá la facturación', 'de tu panel con', 'estructura.']); })) dark = true;
    if (scene(ctx, t, 18.4, 21, K.white, function (lt) { sProof(ctx, lt); })) dark = false;
    if (scene(ctx, t, 21, 25.01, K.white, function (lt) { sCta(ctx, lt, ['Escalá la', ['facturación', K.blue], ['de tu panel.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  // ==================================================== L · Mientras dormís (25 s)
  function Ll(ctx, t) {
    var dur = 25, dark = true;
    if (scene(ctx, t, 0, 4.6, '#101318', function (lt) { PRE.phone(ctx, lt, function (x) { lockscreen(x, lt, [[.3, 'WhatsApp Business', 'Línea 1 desconectada.', '#c5162f', '03:12'], [1.1, 'WhatsApp Business', 'Tenés 31 mensajes sin leer.', null, '03:40'], [1.9, 'Cliente nuevo', '¿Hola? ¿Hay alguien?', null, '04:05'], [2.7, 'WhatsApp Business', 'Línea 2 desconectada.', '#c5162f', '04:22']], '04:31', 'martes 9 de diciembre'); }); })) dark = true;
    if (scene(ctx, t, 4.6, 8, K.black, function (lt) { slam(ctx, lt, .05, ['Mientras dormís,', ['tu panel', K.red], ['se frena.', K.red]], M - 6, 760, 160, K.white, 1.02, .13); T(ctx, 'Y la pauta sigue gastando toda la noche.', M, 1300, { w: 700, s: 44, f: F, c: K.gray, al: eo(p(lt, 1.3, .3)) }); })) dark = true;
    if (scene(ctx, t, 8, 10.8, K.white, function (lt) { slam(ctx, lt, .05, ['Te levantás', ['y ya es tarde.', K.red]], M - 6, 860, 160, K.ink, 1.02, .14); T(ctx, 'Esos clientes ya se fueron a otro panel.', M, 1240, { w: 700, s: 44, f: F, c: '#444', al: eo(p(lt, 1, .3)) }); })) dark = false;
    if (scene(ctx, t, 10.8, 17.8, K.blue, function (lt) { sOffer2(ctx, lt, ['Dueño de panel:', 'tu estructura atiende', 'aunque vos duermas.']); })) dark = true;
    if (scene(ctx, t, 17.8, 21, K.black, function (lt) { T(ctx, 'EN', M, 640, { s: 120, c: K.gray, al: eo(p(lt, 0, .2)) }); slam(ctx, lt, .2, ['24 a 48', 'horas.'], M - 8, 900, 230, K.white, .95, .18); T(ctx, 'Queda andando de día y de noche.', M, 1290, { w: 700, s: 42, f: F, c: K.gray, al: eo(p(lt, 1, .3)) }); })) dark = true;
    if (scene(ctx, t, 21, 25.01, K.white, function (lt) { sCta(ctx, lt, ['Dormí tranquilo.', ['Tu panel sigue.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  // ==================================================== M · ¿Tu panel está listo para escalar? (25 s)
  function Mm(ctx, t) {
    var dur = 25, dark = false;
    if (scene(ctx, t, 0, 3.4, K.white, function (lt) { slam(ctx, lt, .05, ['Dueño de panel:', '¿tu panel está', ['listo para escalar?', K.blue]], M - 6, 720, 120, K.ink, 1.06, .1); })) dark = false;
    if (scene(ctx, t, 3.4, 11, K.black, function (lt) { T(ctx, 'RESPONDÉ RÁPIDO', M, 400, { w: 800, s: 34, f: F, c: K.gray, sp: 3 });
      checklist(ctx, lt, .2, [['¿Tenés líneas de respaldo?', 'Listas para usar, no "después vemos".'], ['¿Si una cae, los chats pasan solos?', 'Sin que nadie tenga que tocar nada.'], ['¿Tu pauta optimiza por ventas?', 'O por mensajes baratos.'], ['¿Sabés cuánto ganás por día?', 'Con números, no a ojo.']], 480, 1.75); })) dark = true;
    if (scene(ctx, t, 11, 14, K.red, function (lt) { slam(ctx, lt, .05, ['Un solo NO', 'y escalar', ['te sale caro.', K.ink]], M - 6, 760, 170, K.white, 1, .14); })) dark = true;
    if (scene(ctx, t, 14, 21, K.blue, function (lt) { sOffer2(ctx, lt, ['Armamos la estructura', 'para escalar tu panel.']); })) dark = true;
    if (scene(ctx, t, 21, 25.01, K.white, function (lt) { sCta(ctx, lt, ['Primero estructura.', ['Después escala.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  // ==================================================== N · Más pauta no es más facturación (24 s)
  function Nn(ctx, t) {
    var dur = 24, dark = true;
    if (scene(ctx, t, 0, 4.4, K.black, function (lt) { T(ctx, 'LA CUENTA QUE NADIE TE HACE', M, 400, { w: 800, s: 34, f: F, c: K.gray, sp: 3 });
      slam(ctx, lt, .15, ['+ pauta'], M - 6, 620, 170, K.white); slam(ctx, lt, .75, ['+ chats'], M - 6, 840, 170, K.white); slam(ctx, lt, 1.35, [['1 sola línea', K.gray]], M - 6, 1060, 150, K.gray);
      var k = eo(p(lt, 2.1, .3)); ctx.fillStyle = K.white; ctx.fillRect(M, 1130, (W - M * 2) * k, 6); slam(ctx, lt, 2.5, [['= caída.', K.red]], M - 6, 1340, 200, K.red); })) dark = true;
    if (scene(ctx, t, 4.4, 9.4, '#e9ebee', function (lt) { PRE.phone(ctx, lt, function (x) { x.fillStyle = '#f0f2f5'; x.fillRect(0, 0, W, H); adsTable(x, lt, .1, 300, [['Escala panel · Dic', '214', '$2.100', 0], ['Escala panel (copia)', '190', '$2.480', 0], ['Remarketing 7 días', '41', '$3.900', 0], ['Captación nueva', '0', '—', 0]]); }); stamp(ctx, lt, 1.8, 1300, 'LÍNEA CAÍDA', 'y la pauta sigue gastando', -.07); })) dark = false;
    if (scene(ctx, t, 9.4, 16.4, K.blue, function (lt) { sOffer2(ctx, lt, ['Primero la estructura,', 'después escalamos', 'la pauta.']); })) dark = true;
    if (scene(ctx, t, 16.4, 20, K.black, function (lt) { steps(ctx, lt); })) dark = true;
    if (scene(ctx, t, 20, 24.01, K.white, function (lt) { sCta(ctx, lt, ['Escalá sin', ['quemar pauta.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  // ==================================================== O · 3 señales de que tocaste techo (26 s)
  function Oo(ctx, t) {
    var dur = 26, dark = true;
    if (scene(ctx, t, 0, 3.4, K.red, function (lt) { slam(ctx, lt, .05, ['3 señales de que', 'tu panel', ['tocó techo.', K.ink]], M - 6, 700, 150, K.white, 1.02, .1); })) dark = true;
    if (scene(ctx, t, 3.4, 12.4, K.black, function (lt) { T(ctx, 'DUEÑO DE PANEL, FIJATE:', M, 420, { w: 800, s: 34, f: F, c: K.gray, sp: 3 });
      numbered(ctx, lt, .3, [['Subís pauta y no crece.', 'La facturación queda igual o baja.'], ['Tu equipo no da abasto.', 'Chats que esperan horas.'], ['Se cae una línea', 'y se frena todo el panel.']], 520, K.white, K.gray, 2.7); })) dark = true;
    if (scene(ctx, t, 12.4, 15.4, K.white, function (lt) { slam(ctx, lt, .05, ['Si te pasa una,', 'no necesitás', ['más pauta.', K.red]], M - 6, 680, 150, K.ink, 1.04, .12); T(ctx, 'Necesitás estructura.', M - 4, 1260, { s: fit(ctx, 'Necesitás estructura.', W - M * 2, 100), c: K.blue, al: eo(p(lt, 1.4, .3)) }); })) dark = false;
    if (scene(ctx, t, 15.4, 22.4, K.blue, function (lt) { sOffer2(ctx, lt, ['Estructura para', 'romper el techo', 'de tu panel.']); })) dark = true;
    if (scene(ctx, t, 22.4, 26.01, K.white, function (lt) { sCta(ctx, lt, ['Rompé el techo', ['de tu panel.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  var MAP = { J: [Jj, 24], K: [Kk, 25], L: [Ll, 25], M: [Mm, 25], N: [Nn, 24], O: [Oo, 26] };
  function draw(ctx, t) { PRE.t = t; ctx.save(); MAP[V][0](ctx, t); ctx.restore(); }
  window.ANIM = { W: W, H: H, DUR: MAP[V][1], draw: draw };
})();
