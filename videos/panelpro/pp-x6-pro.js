// PanelPro Ads · 6 anuncios animados "editoriales" · 1080x1920 · 30 fps · variante por window.CUTS (D, E, F, G, H, I)
// Lenguaje: fondos planos a pantalla completa, tipografía gigante alineada a la izquierda, cortes secos con golpe de zoom,
// interfaces reales (pantalla bloqueada, chat de WhatsApp, administrador de anuncios). Siempre "para dueños de panel".
(function () {
  'use strict';
  var V = window.CUTS || 'D', W = 1080, H = 1920, M = 84;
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
  function lockscreen(ctx, lt, notes) {
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2338'); g.addColorStop(1, '#07090d'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    T(ctx, 'lunes 8 de diciembre', W / 2, 360, { w: 700, s: 40, f: F, a: 'center', c: 'rgba(255,255,255,.85)' });
    T(ctx, '10:14', W / 2, 560, { w: 800, s: 220, f: F, a: 'center', c: '#fff', sp: -6 });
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

  // ==================================================== D · Notificaciones (26 s)
  function Dd(ctx, t) {
    var dur = 26, dark = true;
    if (scene(ctx, t, 0, 4.2, '#101318', function (lt) { PRE.phone(ctx, lt, function (x) { lockscreen(x, lt, [[.4, 'WhatsApp Business', 'Línea 2 desconectada.', '#c5162f'], [1.2, 'WhatsApp Business', 'Tenés 23 mensajes sin leer.'], [2, 'WhatsApp Business', 'Línea 3 desconectada.', '#c5162f'], [2.8, 'Cliente nuevo', '¿Hola? ¿Están?']]); }); })) dark = true;
    if (scene(ctx, t, 4.2, 7, K.white, function (lt) { slam(ctx, lt, .05, ['Otra', 'vez.'], M - 8, 900, 330, K.ink, .92, .2); T(ctx, 'Dueño de panel: ¿cuántas veces te pasó este mes?', M, 1340, { w: 700, s: 42, f: F, c: '#444', al: eo(p(lt, .8, .3)) }); })) dark = false;
    if (scene(ctx, t, 7, 11, K.red, function (lt) { [['Pauta', 'prendida.'], ['Línea', 'caída.'], ['Plata', 'tirada.']].forEach(function (r, i) { var a = i * 1.25; if (lt >= a && (lt < a + 1.25 || i === 2)) { var k = eo5(p(lt, a, .2)); ctx.save(); ctx.translate(0, (1 - k) * 40); T(ctx, r[0], M - 8, 860, { s: 250, c: K.white }); T(ctx, r[1], M - 8, 1100, { s: 250, c: K.ink }); ctx.restore(); } }); })) dark = true;
    if (scene(ctx, t, 11, 18, K.blue, function (lt) { sOffer(ctx, lt, ['Te instalamos la', 'estructura de WhatsApp', 'de tu panel.']); })) dark = true;
    if (scene(ctx, t, 18, 21.5, K.black, function (lt) { T(ctx, 'EN', M, 640, { s: 120, c: K.gray, al: eo(p(lt, 0, .2)) }); slam(ctx, lt, .2, ['24 a 48', 'horas.'], M - 8, 900, 230, K.white, .95, .18); T(ctx, 'Queda andando. Sin meses de "diagnóstico".', M, 1290, { w: 700, s: 42, f: F, c: K.gray, al: eo(p(lt, 1, .3)) }); })) dark = true;
    if (scene(ctx, t, 21.5, 26.01, K.white, function (lt) { sCta(ctx, lt, ['Que tu panel', ['no se frene.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  // ==================================================== E · Chat sin respuesta (25 s)
  function Ee(ctx, t) {
    var dur = 25, dark = false;
    if (scene(ctx, t, 0, 6.2, '#101318', function (lt) { PRE.phone(ctx, lt, function (x) { waChat(x, lt, [[.3, 'Hola! Me pasás info?', '10:02'], [1.3, 'Hola??', '10:15'], [2.3, 'Están?', '10:41'], [3.4, 'Bueno, me voy a otro lado.', '11:20']]); });
      var k = eo5(p(lt, 4.4, .3)); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; ctx.translate(W / 2, 1220); ctx.rotate(-.06); ctx.scale(lerp(1.4, 1, k), lerp(1.4, 1, k)); ctx.strokeStyle = K.red; ctx.lineWidth = 12; rr(ctx, -380, -90, 760, 180, 20); ctx.stroke(); T(ctx, 'SIN RESPUESTA', 0, 36, { s: 92, a: 'center', c: K.red }); ctx.restore(); } })) dark = true;
    if (scene(ctx, t, 6.2, 9.6, K.black, function (lt) { slam(ctx, lt, .05, ['Ese cliente', ['no vuelve.', K.red]], M - 6, 860, 180, K.white, 1, .14); T(ctx, 'Y lo pagaste con tu pauta.', M, 1260, { w: 800, s: 52, f: F, c: K.gray, al: eo(p(lt, 1, .3)) }); })) dark = true;
    if (scene(ctx, t, 9.6, 16.6, K.blue, function (lt) { sOffer(ctx, lt, ['Dueño de panel:', 'que ningún chat', 'quede sin respuesta.']); })) dark = true;
    if (scene(ctx, t, 16.6, 20.6, K.white, function (lt) { sProof(ctx, lt); })) dark = false;
    if (scene(ctx, t, 20.6, 25.01, K.white, function (lt) { sCta(ctx, lt, ['Atendé a', ['todos.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  // ==================================================== F · POV agencia (25 s)
  function Ff(ctx, t) {
    var dur = 25, dark = false;
    if (scene(ctx, t, 0, 4.2, K.white, function (lt) { T(ctx, 'POV:', M, 470, { s: 120, c: K.blue, al: eo(p(lt, 0, .2)) }); slam(ctx, lt, .3, ['sos dueño de panel', 'y tu agencia te dice:'], M, 620, 76, K.ink, 1.1, .08);
      var k = eo5(p(lt, 1.6, .35)); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; ctx.translate(M, 900); ctx.scale(lerp(.8, 1, k), lerp(.8, 1, k)); ctx.fillStyle = '#e9e9ec'; rr(ctx, 0, 0, 840, 300, 50); ctx.fill(); ctx.beginPath(); ctx.moveTo(80, 300); ctx.lineTo(60, 370); ctx.lineTo(150, 300); ctx.fill(); T(ctx, '"Estamos', 60, 130, { s: 100, c: K.ink }); T(ctx, 'optimizando."', 60, 240, { s: 100, c: K.ink }); ctx.restore(); } })) dark = false;
    if (scene(ctx, t, 4.2, 8.4, '#e9ebee', function (lt) { PRE.phone(ctx, lt, function (x) { x.fillStyle = '#f0f2f5'; x.fillRect(0, 0, W, H); adsTable(x, lt, .1, 300, [['Campaña nueva (copia 4)', '9', '$6.900', 0], ['NO TOCAR', '3', '$11.300', 0], ['Prueba final final', '0', '—', 0], ['Escala?? (2)', '5', '$8.120', 0]]); });
      var k = eo5(p(lt, 1.6, .3)); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; ctx.translate(W / 2, 1300); ctx.rotate(-.07); ctx.scale(lerp(1.5, 1, k), lerp(1.5, 1, k)); ctx.strokeStyle = K.red; ctx.lineWidth = 12; rr(ctx, -420, -100, 840, 200, 20); ctx.stroke(); T(ctx, '3 SEMANAS', 0, -10, { s: 84, a: 'center', c: K.red }); T(ctx, '"optimizando"', 0, 70, { w: 800, s: 54, f: F, a: 'center', c: K.red }); ctx.restore(); } })) dark = false;
    if (scene(ctx, t, 8.4, 11.2, K.black, function (lt) { slam(ctx, lt, .05, ['¿Optimizando', ['qué?', K.red]], M - 6, 900, 170, K.white, 1.05, .25); })) dark = true;
    if (scene(ctx, t, 11.2, 18, K.blue, function (lt) { slam(ctx, lt, .05, ['Con nosotros ves', 'cada cambio en tu', 'administrador de anuncios.'], M, 420, 76, K.white, 1.08, .06);
      [['09:12', 'Pausamos el anuncio que gastaba de más.'], ['11:40', 'Más presupuesto a la campaña que vende.'], ['14:25', 'Creativo nuevo en prueba.'], ['17:05', 'Te pasamos los números del día.']].forEach(function (r, i) { var a = 1.2 + i * .8, k = eo5(p(lt, a, .3)); if (k <= 0) return; var y = 760 + i * 200; rule(ctx, lt, a, y, 'rgba(255,255,255,.4)'); ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2);
        T(ctx, r[0], M, y + 110, { w: 800, s: 50, f: F, c: 'rgba(255,255,255,.65)' }); T(ctx, r[1], M + 170, y + 110, { w: 800, s: 35, f: F, c: K.white }); ctx.restore(); }); })) dark = true;
    if (scene(ctx, t, 18, 21, K.white, function (lt) { sProof(ctx, lt); })) dark = false;
    if (scene(ctx, t, 21, 25.01, K.white, function (lt) { sCta(ctx, lt, ['Basta de', ['"optimizando".', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  // ==================================================== G · La cuenta (25 s)
  function Gg(ctx, t) {
    var dur = 25, dark = true;
    if (scene(ctx, t, 0, 5.6, K.black, function (lt) { T(ctx, 'DUEÑO DE PANEL, HACÉ ESTA CUENTA:', M, 420, { w: 800, s: 34, f: F, c: K.gray, sp: 3 });
      var rows = [['Facturás por día', '$180.000', .5], ['Días con WhatsApp frenado', '× 6', 1.4], ['Por mes no entran', '', 2.4]];
      rows.forEach(function (r, i) { var k = eo5(p(lt, r[2], .3)); if (k <= 0) return; var y = 560 + i * 260; rule(ctx, lt, r[2], y, 'rgba(255,255,255,.25)'); ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2);
        T(ctx, r[0], M, y + 70, { w: 700, s: 42, f: F, c: K.gray }); var val = i === 2 ? '$' + money(1080000 * eo(p(lt, 2.6, 1.4))) : r[1]; T(ctx, val, M - 4, y + 210, { s: i === 2 ? 170 : 140, c: i === 2 ? K.red : K.white }); ctx.restore(); });
      T(ctx, 'Ejemplo ilustrativo.', M, 1450, { w: 600, s: 30, f: F, c: '#555' }); })) dark = true;
    if (scene(ctx, t, 5.6, 8.8, K.red, function (lt) { T(ctx, 'EN UN AÑO:', M, 640, { w: 800, s: 44, f: F, c: K.white, sp: 3 }); var n = 12960000 * eo(p(lt, .1, 1.2)); T(ctx, '$' + money(n), M - 6, 880, { s: fit(ctx, '$12.960.000', W - M * 2, 190), c: K.white }); slam(ctx, lt, 1.4, ['que no entran a', 'tu panel.'], M, 1080, 96, K.ink, 1.04, .08); })) dark = true;
    if (scene(ctx, t, 8.8, 15.8, K.blue, function (lt) { sOffer(ctx, lt, ['Eso lo frenamos', 'con estructura,', 'no con suerte.']); })) dark = true;
    if (scene(ctx, t, 15.8, 20.4, K.black, function (lt) { T(ctx, 'ASÍ ARRANCAMOS', M, 420, { w: 800, s: 34, f: F, c: K.gray, sp: 3 });
      [['Hoy', 'Llamada de diagnóstico.'], ['24–48 h', 'Instalado en tu panel.'], ['Semana 1', 'Primeros números en la mesa.']].forEach(function (r, i) { var a = .2 + i * .55, k = eo5(p(lt, a, .3)); if (k <= 0) return; var y = 500 + i * 330; rule(ctx, lt, a, y, 'rgba(255,255,255,.25)'); ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2);
        T(ctx, r[0], M - 4, y + 180, { s: 150, c: K.white }); T(ctx, r[1], M, y + 260, { w: 700, s: 44, f: F, c: K.gray }); ctx.restore(); }); })) dark = true;
    if (scene(ctx, t, 20.4, 25.01, K.white, function (lt) { sCta(ctx, lt, ['Dejá de perder', ['esa plata.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  // ==================================================== H · 3 errores (28 s)
  function Hh(ctx, t) {
    var dur = 28, dark = false;
    if (scene(ctx, t, 0, 3.6, K.white, function (lt) { slam(ctx, lt, .05, [['3 errores', K.red], 'que le están', 'comiendo el', 'margen a tu panel.'], M - 6, 600, 150, K.ink, 1, .1); })) dark = false;
    var E = [['Depender de', 'una sola línea.', 'Se cae y se frena todo: chats, ventas y pauta.'], ['Optimizar por', 'mensajes.', 'Mensajes baratos que no compran no son ventas.'], ['Delegar la pauta', 'a ciegas.', 'Si no ves qué se toca, no sabés qué se rompe.']];
    E.forEach(function (e, i) { var a = 3.6 + i * 4.4; if (scene(ctx, t, a, a + 4.4, K.black, function (lt) { T(ctx, 'ERROR ' + (i + 1), M, 560, { s: 70, c: K.red, al: eo(p(lt, 0, .2)) }); slam(ctx, lt, .25, [e[0], e[1]], M - 6, 800, 140, K.white, 1.02, .12); T(ctx, e[2], M, 1220, { w: 700, s: 44, f: F, c: K.gray, al: eo(p(lt, 1.4, .3)) }); })) dark = true; });
    if (scene(ctx, t, 16.8, 23.6, K.blue, function (lt) { sOffer(ctx, lt, ['Los tres', 'te los resolvemos', 'nosotros.']); })) dark = true;
    if (scene(ctx, t, 23.6, 28.01, K.white, function (lt) { sCta(ctx, lt, ['No cometas', ['el cuarto.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  // ==================================================== I · Antes / con PanelPro (25 s)
  function Ii(ctx, t) {
    var dur = 25, dark = true;
    if (scene(ctx, t, 0, 2.6, K.black, function (lt) { slam(ctx, lt, .05, ['Dueño de panel:', ['así está tu panel', K.red], 'y así podría estar.'], M, 820, 92, K.white, 1.1, .08); })) dark = true;
    var R = [['Una sola línea de WhatsApp', 'Estructura con respaldo'], ['Mensajes baratos que no compran', 'Pauta optimizada por ventas'], ['Un PDF a fin de mes', 'Ves cada cambio en tu cuenta'], ['No sabés cuánto ganás', 'Dashboard de caja, día por día']];
    if (scene(ctx, t, 2.6, 13.6, K.black, function (lt) {
      R.forEach(function (r, i) { var a = i * 2.6, k = eo(p(lt, a, .3)), k2 = eo(p(lt, a + 1.1, .4)), y = 330 + i * 360;
        if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k;
        ctx.fillStyle = K.red; ctx.fillRect(0, y, W * .5 * k, 320); T(ctx, 'HOY', 40, y + 60, { w: 800, s: 28, f: F, c: 'rgba(255,255,255,.8)', sp: 3 });
        font(ctx, 900, 48); var words = r[0].split(' '), ln = [''], cur = 0; words.forEach(function (w) { if (ctx.measureText((ln[cur] + ' ' + w).trim()).width > 460) { ln.push(w); cur++; } else ln[cur] = (ln[cur] + ' ' + w).trim(); });
        ln.forEach(function (l, j) { T(ctx, l, 40, y + 140 + j * 56, { s: 48, c: K.white }); });
        if (k2 > 0) { ctx.fillStyle = K.blue; ctx.fillRect(W * .5, y, W * .5 * k2, 320); ctx.globalAlpha *= k2; T(ctx, 'CON PANELPRO', W * .5 + 40, y + 60, { w: 800, s: 28, f: F, c: 'rgba(255,255,255,.85)', sp: 3 });
          font(ctx, 900, 48); var w2 = r[1].split(' '), l2 = [''], c2 = 0; w2.forEach(function (w) { if (ctx.measureText((l2[c2] + ' ' + w).trim()).width > 450) { l2.push(w); c2++; } else l2[c2] = (l2[c2] + ' ' + w).trim(); });
          l2.forEach(function (l, j) { T(ctx, l, W * .5 + 40, y + 140 + j * 56, { s: 48, c: K.white }); }); }
        ctx.restore(); });
    })) dark = true;
    if (scene(ctx, t, 13.6, 17.4, K.white, function (lt) { sProof(ctx, lt); })) dark = false;
    if (scene(ctx, t, 17.4, 25.01, K.white, function (lt) { sCta(ctx, lt, ['Pasá a la', ['columna azul.', K.blue]]); })) dark = false;
    header(ctx, t, dark, dur);
  }

  var MAP = { D: [Dd, 26], E: [Ee, 25], F: [Ff, 25], G: [Gg, 25], H: [Hh, 28], I: [Ii, 25] };
  function draw(ctx, t) { PRE.t = t; ctx.save(); MAP[V][0](ctx, t); ctx.restore(); }
  window.ANIM = { W: W, H: H, DUR: MAP[V][1], draw: draw };
})();
