// "Cómo es la llamada" · La Mesa Chica · video explicativo para la página de gracias · 1920x1080 · 30 fps · 62 s
// Misma estética que la landing: negro profundo, blanco, dorado solo como firma, verde para lo que está listo.
(function () {
  'use strict';
  var W = 1920, H = 1080, DUR = 62;
  var C = { bg: '#0a0a0a', ink: '#fafafa', mut: 'rgba(250,250,250,.62)', dim: 'rgba(250,250,250,.36)', line: 'rgba(255,255,255,.10)', line2: 'rgba(255,255,255,.18)', card: '#141414', gold: '#d4af6a', green: '#3ddc97', red: '#ff6b5e', wa: '#25d366' };
  var F = 'Geist, Inter, sans-serif';

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function p(t, a, d) { return clamp((t - a) / d, 0, 1); }
  function eo(x) { return 1 - Math.pow(1 - x, 3); }
  function eo5(x) { return 1 - Math.pow(1 - x, 5); }
  function eio(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function font(ctx, w, s, sp) { ctx.font = w + ' ' + s + 'px ' + F; try { ctx.letterSpacing = (sp != null ? sp : -s * .04) + 'px'; } catch (e) {} }
  function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(ctx, s, x, y, o) { o = o || {}; font(ctx, o.w || 600, o.s || 40, o.sp); ctx.textAlign = o.a || 'left'; ctx.textBaseline = 'alphabetic'; var b = ctx.globalAlpha; ctx.globalAlpha = b * (o.al == null ? 1 : o.al); ctx.fillStyle = o.c || C.ink; ctx.fillText(s, x, y); ctx.globalAlpha = b; return ctx.measureText(s).width; }
  function card(ctx, x, y, w, h, r, edge) {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24; ctx.fillStyle = C.card; rr(ctx, x, y, w, h, r); ctx.fill(); ctx.restore();
    ctx.strokeStyle = edge || C.line2; ctx.lineWidth = 2; rr(ctx, x + 1, y + 1, w - 2, h - 2, r); ctx.stroke();
  }
  function check(ctx, x, y, r, k, col) {
    if (k <= 0) return; ctx.save(); ctx.fillStyle = col || C.green; ctx.globalAlpha *= Math.min(1, k * 2); ctx.beginPath(); ctx.arc(x, y, r * eo5(k), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#04210f'; ctx.lineWidth = r * .22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; var q = p(k, .3, .7);
    ctx.beginPath(); ctx.moveTo(x - r * .42, y + r * .02); var mx = x - r * .1, my = y + r * .32; if (q < .4) ctx.lineTo(lerp(x - r * .42, mx, q / .4), lerp(y + r * .02, my, q / .4)); else { ctx.lineTo(mx, my); ctx.lineTo(lerp(mx, x + r * .45, (q - .4) / .6), lerp(my, y - r * .3, (q - .4) / .6)); } ctx.stroke(); ctx.restore();
  }

  // ------------------------------------------------------------ escenas: [inicio, fin]
  var S = { intro: [0, 6.2], call: [6, 13.2], nums: [13, 25.2], prob: [25, 35.2], goal: [35, 42.2], prep: [42, 49.2], steps: [49, 56.2], out: [56, 62] };
  function vis(t, s) { var a = S[s][0], b = S[s][1]; if (t < a || t > b) return 0; return Math.min(eo(p(t, a, .55)), 1 - eio(p(t, b - .45, .45))); }

  // título de escena a la izquierda, con revelado por línea
  function title(ctx, t, s, label, lines, sub, x, y) {
    var a = S[s][0], v = vis(t, s); if (v <= 0) return;
    x = x || 150; y = y || 330;
    ctx.save(); ctx.globalAlpha = v;
    var kl = eo(p(t, a + .1, .5)); txt(ctx, label, x, y - 110 + (1 - kl) * 12, { w: 600, s: 28, c: C.gold, sp: 5, al: kl });
    lines.forEach(function (ln, i) {
      var k = eo5(p(t, a + .2 + i * .14, .8)), ly = y + i * 104;
      ctx.save(); ctx.beginPath(); ctx.rect(0, ly - 96, W, 122); ctx.clip();
      txt(ctx, ln, x, ly + (1 - k) * 110, { w: 700, s: 100, c: i === lines.length - 1 && lines.length > 1 && s !== 'out' ? C.ink : C.ink });
      ctx.restore();
    });
    if (sub) { var ks = eo(p(t, a + .7, .6)); sub.forEach(function (l, i) { txt(ctx, l, x, y + lines.length * 104 + 40 + i * 54 + (1 - ks) * 14, { w: 400, s: 40, c: C.mut, al: ks, sp: -.4 }); }); }
    ctx.restore();
  }

  // ------------------------------------------------------------ 1. intro
  function intro(ctx, t) {
    var v = vis(t, 'intro'); if (v <= 0) return;
    ctx.save(); ctx.globalAlpha = v;
    mark(ctx, W / 2, 300, 70, .2, t);
    var k1 = eo(p(t, .5, .6)); txt(ctx, 'LA MESA CHICA · ANTES DE LA LLAMADA', W / 2, 450 + (1 - k1) * 12, { w: 600, s: 28, a: 'center', c: C.gold, sp: 6, al: k1 });
    ['Así es tu llamada', 'de diagnóstico.'].forEach(function (l, i) {
      var k = eo5(p(t, .8 + i * .16, .9)), ly = 600 + i * 128;
      ctx.save(); ctx.beginPath(); ctx.rect(0, ly - 118, W, 150); ctx.clip(); txt(ctx, l, W / 2, ly + (1 - k) * 140, { w: 700, s: 128, a: 'center', c: i ? C.dim : C.ink }); ctx.restore();
    });
    var k3 = eo(p(t, 1.8, .7)); txt(ctx, 'Qué vamos a ver y qué tenés que tener listo para que te sirva.', W / 2, 860 + (1 - k3) * 14, { w: 400, s: 40, a: 'center', c: C.mut, al: k3, sp: -.4 });
    ctx.restore();
  }

  // ------------------------------------------------------------ 2. llamada 1 a 1
  function call(ctx, t) {
    var v = vis(t, 'call'); if (v <= 0) return; var a = S.call[0], lt = t - a;
    title(ctx, t, 'call', '01 · LA LLAMADA', ['Una charla', '1 a 1 con Fran.'], ['Sin guion ni presión: miramos', 'tu panel y vemos si encajás.']);
    ctx.save(); ctx.globalAlpha = v;
    var x0 = 1040, y0 = 250;
    [['Fran', '#2a2116', 'rgba(212,175,106,.55)'], ['Vos', '#16202c', 'rgba(110,150,255,.5)']].forEach(function (d, j) {
      var k = eo5(p(t, a + .3 + j * .18, .8)); if (k <= 0) return;
      var x = x0 + j * 390, y = y0 + (1 - k) * 60, w = 360, h = 460;
      ctx.save(); ctx.globalAlpha *= k;
      var g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, d[1]); g.addColorStop(1, '#0c0c0c');
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; ctx.fillStyle = g; rr(ctx, x, y, w, h, 30); ctx.fill(); ctx.restore();
      ctx.save(); rr(ctx, x, y, w, h, 30); ctx.clip();
      var sx = x + w / 2, sy = y + h * .56 + Math.sin(t * 1.4 + j) * 3;
      var rim = ctx.createRadialGradient(sx - 50, sy - 90, 10, sx, sy, 230); rim.addColorStop(0, d[2]); rim.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = rim; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#060606'; ctx.beginPath(); ctx.arc(sx, sy - 60, 64, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(sx, sy + 150, 150, 130, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = d[2]; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, sy - 60, 64, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = C.line2; ctx.lineWidth = 2; rr(ctx, x + 1, y + 1, w - 2, h - 2, 30); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(ctx, x + 20, y + h - 70, 120, 50, 25); ctx.fill(); txt(ctx, d[0], x + 80, y + h - 35, { w: 600, s: 28, a: 'center' });
      var speaking = Math.floor(lt * .9) % 2 === j;
      if (speaking) for (var b = 0; b < 5; b++) { var bh = 10 + Math.abs(Math.sin(t * 9 + b * 1.3)) * 26; ctx.fillStyle = C.green; rr(ctx, x + w - 90 + b * 13, y + h - 45 - bh / 2, 7, bh, 3.5); ctx.fill(); }
      ctx.restore();
    });
    // barra de la videollamada
    var kb = eo(p(t, a + .9, .6)); if (kb > 0) {
      ctx.save(); ctx.globalAlpha *= kb; var bx = x0 + 375 - 170, by = y0 + 500;
      ctx.fillStyle = '#161616'; rr(ctx, bx, by, 340, 84, 42); ctx.fill(); ctx.strokeStyle = C.line2; ctx.lineWidth = 2; rr(ctx, bx, by, 340, 84, 42); ctx.stroke();
      [['#262626', 'mic'], ['#262626', 'cam'], [C.red, 'end']].forEach(function (b, i) { var cx = bx + 70 + i * 100, cy = by + 42; ctx.fillStyle = b[0]; ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
        if (b[1] === 'mic') { rr(ctx, cx - 7, cy - 15, 14, 22, 7); ctx.moveTo(cx - 13, cy + 1); ctx.quadraticCurveTo(cx, cy + 20, cx + 13, cy + 1); ctx.moveTo(cx, cy + 11); ctx.lineTo(cx, cy + 16); }
        else if (b[1] === 'cam') { rr(ctx, cx - 15, cy - 9, 20, 18, 4); ctx.moveTo(cx + 7, cy - 3); ctx.lineTo(cx + 15, cy - 8); ctx.lineTo(cx + 15, cy + 8); ctx.lineTo(cx + 7, cy + 3); }
        else { ctx.moveTo(cx - 13, cy + 3); ctx.quadraticCurveTo(cx, cy - 12, cx + 13, cy + 3); }
        ctx.stroke(); });
      ctx.restore();
    }
    // en vivo
    var kl = eo(p(t, a + .6, .5)); if (kl > 0) { ctx.save(); ctx.globalAlpha *= kl; ctx.fillStyle = 'rgba(0,0,0,.65)'; rr(ctx, x0 + 20, y0 + 20, 190, 48, 24); ctx.fill(); ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(x0 + 46, y0 + 44, 8 * (1 + .25 * Math.sin(t * 6)), 0, Math.PI * 2); ctx.fill(); txt(ctx, 'EN VIVO', x0 + 64, y0 + 54, { w: 600, s: 24, sp: 3 }); ctx.restore(); }
    ctx.restore();
  }

  // ------------------------------------------------------------ 3. tus números
  var ROWS = ['Facturación por mes', 'Inversión en pauta por mes', 'Cantidad de líneas de WhatsApp', 'Costo por conversación (si lo sabés)'];
  function nums(ctx, t) {
    var v = vis(t, 'nums'); if (v <= 0) return; var a = S.nums[0];
    title(ctx, t, 'nums', '02 · TUS NÚMEROS', ['Traé los números', 'reales de tu panel.'], ['Con datos reales el diagnóstico', 'sirve. Con "más o menos", no.']);
    ctx.save(); ctx.globalAlpha = v;
    var x = 1040, y = 200, w = 740, h = 680, kc = eo5(p(t, a + .3, .8));
    ctx.save(); ctx.globalAlpha *= kc; ctx.translate(0, (1 - kc) * 50);
    card(ctx, x, y, w, h, 32);
    txt(ctx, 'Tu panel hoy', x + 44, y + 78, { w: 700, s: 40 });
    var done = ROWS.reduce(function (n, r, i) { return n + (p(t, a + 1.6 + i * 2.3, 1.6) >= 1 ? 1 : 0); }, 0);
    txt(ctx, done + ' de 4 listos', x + w - 44, y + 76, { w: 600, s: 26, a: 'right', c: done === 4 ? C.green : C.dim });
    ROWS.forEach(function (r, i) {
      var ry = y + 130 + i * 132, k = p(t, a + 1.6 + i * 2.3, 1.6), on = k > 0;
      txt(ctx, r, x + 44, ry + 36, { w: 500, s: 28, c: on ? C.mut : C.dim, sp: -.3 });
      var fx = x + 44, fy = ry + 54, fw = w - 88 - 80, fh = 58;
      ctx.fillStyle = '#0a0a0a'; rr(ctx, fx, fy, fw, fh, 14); ctx.fill();
      ctx.strokeStyle = on && k < 1 ? '#fff' : k >= 1 ? 'rgba(61,220,151,.6)' : C.line2; ctx.lineWidth = 2; rr(ctx, fx, fy, fw, fh, 14); ctx.stroke();
      // el dato se "carga": una barra de escritura recorre el campo
      if (on) { var q = eio(p(k, 0, .75)); ctx.fillStyle = 'rgba(255,255,255,.14)'; rr(ctx, fx + 20, fy + 22, (fw - 40) * q * .62, 14, 7); ctx.fill();
        if (k < .8 && Math.floor(t * 2.4) % 2 === 0) { ctx.fillStyle = '#fff'; ctx.fillRect(fx + 26 + (fw - 40) * q * .62, fy + 14, 3, 30); } }
      check(ctx, x + w - 84, fy + fh / 2, 26, p(k, .78, .22));
    });
    ctx.restore(); ctx.restore();
  }

  // ------------------------------------------------------------ 4. problemas
  var CHIPS = ['Líneas que se caen', 'Pauta que no escala', 'Creativos que no convierten', 'Facturación estancada', 'No sé qué medir', 'Todo depende de mí'];
  var PICK = [[0, 0], [1, 1], [3, 2]];
  function prob(ctx, t) {
    var v = vis(t, 'prob'); if (v <= 0) return; var a = S.prob[0];
    title(ctx, t, 'prob', '03 · LO QUE TE FRENA', ['Pensá los 3', 'problemas que', 'más te frenan.'], ['Son los que vamos a atacar primero.']);
    ctx.save(); ctx.globalAlpha = v;
    CHIPS.forEach(function (c, i) {
      var k = eo5(p(t, a + .4 + i * .12, .7)); if (k <= 0) return;
      var col = i % 2, row = Math.floor(i / 2), x = 1020 + col * 400, y = 270 + row * 160 + (1 - k) * 40, w = 370, h = 124;
      var sel = null; PICK.forEach(function (pk) { if (pk[0] === i) sel = pk[1]; });
      var ks = sel == null ? 0 : eo5(p(t, a + 2.6 + sel * 1.6, .6));
      ctx.save(); ctx.globalAlpha *= k;
      ctx.fillStyle = ks > 0 ? 'rgba(255,255,255,' + (.04 + .06 * ks) + ')' : 'rgba(255,255,255,.03)'; rr(ctx, x, y, w, h, 24); ctx.fill();
      ctx.strokeStyle = ks > 0 ? 'rgba(255,255,255,' + (.18 + .7 * ks) + ')' : C.line2; ctx.lineWidth = ks > 0 ? 3 : 2; rr(ctx, x + 1, y + 1, w - 2, h - 2, 24); ctx.stroke();
      // texto en dos líneas si hace falta
      font(ctx, 600, 32, -.6); var words = c.split(' '), l1 = '', l2 = '';
      words.forEach(function (wd) { if (!l2 && ctx.measureText((l1 + ' ' + wd).trim()).width < w - 120) l1 = (l1 + ' ' + wd).trim(); else l2 = (l2 + ' ' + wd).trim(); });
      var ty = l2 ? y + 56 : y + 74; txt(ctx, l1, x + 32, ty, { w: 600, s: 32, c: ks > 0 ? C.ink : C.mut, sp: -.6 }); if (l2) txt(ctx, l2, x + 32, ty + 40, { w: 600, s: 32, c: ks > 0 ? C.ink : C.mut, sp: -.6 });
      if (ks > 0) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(x + w - 48, y + h / 2, 26 * ks, 0, Math.PI * 2); ctx.fill(); txt(ctx, String(sel + 1), x + w - 48, y + h / 2 + 11, { w: 700, s: 30, a: 'center', c: '#0a0a0a', al: ks }); }
      ctx.restore();
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 5. objetivo
  function goal(ctx, t) {
    var v = vis(t, 'goal'); if (v <= 0) return; var a = S.goal[0];
    title(ctx, t, 'goal', '04 · TU OBJETIVO', ['¿A dónde querés', 'llegar en 6 meses?'], ['Un número concreto. Así sabemos', 'si te podemos llevar ahí.']);
    ctx.save(); ctx.globalAlpha = v;
    var x = 1040, y = 230, w = 740, h = 600, kc = eo5(p(t, a + .3, .8));
    ctx.save(); ctx.globalAlpha *= kc; ctx.translate(0, (1 - kc) * 50); card(ctx, x, y, w, h, 32);
    var cx0 = x + 70, cy0 = y + h - 120, cw = w - 140, ch = 360;
    ctx.strokeStyle = C.line; ctx.lineWidth = 2; for (var g = 0; g < 4; g++) { ctx.beginPath(); ctx.moveTo(cx0, cy0 - g * ch / 3); ctx.lineTo(cx0 + cw, cy0 - g * ch / 3); ctx.stroke(); }
    txt(ctx, 'Hoy', cx0, cy0 + 60, { w: 600, s: 28, c: C.mut }); txt(ctx, 'En 6 meses', cx0 + cw, cy0 + 60, { w: 600, s: 28, a: 'right', c: C.mut });
    var pr = eio(p(t, a + 1.2, 2.4));
    function yAt(f) { return cy0 - 60 - (Math.pow(f, 1.7) * (ch - 90)); }
    ctx.setLineDash([16, 14]); ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
    for (var k = 0; k <= 60 * pr; k++) { var f = k / 60; k ? ctx.lineTo(cx0 + f * cw, yAt(f)) : ctx.moveTo(cx0, yAt(0)); } ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx0, yAt(0), 12, 0, Math.PI * 2); ctx.fill();
    var kf = eo5(p(t, a + 3.4, .7)); if (kf > 0) {
      var fx = cx0 + cw, fy = yAt(1);
      ctx.save(); ctx.globalAlpha *= kf; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(fx, fy, 16 * kf, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; rr(ctx, fx - 250, fy - 112, 230, 76, 20); ctx.fill(); txt(ctx, 'Tu objetivo', fx - 135, fy - 62, { w: 700, s: 30, a: 'center', c: '#0a0a0a' });
      ctx.restore();
    }
    ctx.restore(); ctx.restore();
  }

  // ------------------------------------------------------------ 6. antes de conectarte
  function icon(ctx, kind, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = C.gold; ctx.fillStyle = C.gold; ctx.lineWidth = s * .07; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'socio') { ctx.beginPath(); ctx.arc(-s * .17, -s * .12, s * .14, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(-s * .17, s * .34, s * .25, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.beginPath(); ctx.arc(s * .2, -s * .06, s * .12, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(s * .2, s * .36, s * .21, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
    else if (kind === 'calma') { ctx.beginPath(); ctx.moveTo(-s * .3, -s * .02); ctx.lineTo(0, -s * .28); ctx.lineTo(s * .3, -s * .02); ctx.moveTo(-s * .22, -s * .08); ctx.lineTo(-s * .22, s * .28); ctx.lineTo(s * .22, s * .28); ctx.lineTo(s * .22, -s * .08); ctx.stroke(); }
    else { for (var i = 0; i < 4; i++) { var bh = s * (.14 + i * .12); rr(ctx, -s * .27 + i * s * .15, s * .28 - bh, s * .1, bh, s * .03); ctx.fill(); } }
    ctx.restore();
  }
  function prep(ctx, t) {
    var v = vis(t, 'prep'); if (v <= 0) return; var a = S.prep[0];
    title(ctx, t, 'prep', '05 · ANTES DE CONECTARTE', ['Tres cosas', 'que hacen la', 'diferencia.']);
    ctx.save(); ctx.globalAlpha = v;
    [['socio', 'Si decidís con un socio,', 'que esté en la llamada.'], ['calma', 'Un lugar tranquilo,', 'sin apuro.'], ['senal', 'Buena señal y el', 'celu cargado.']].forEach(function (d, i) {
      var k = eo5(p(t, a + .5 + i * .45, .8)); if (k <= 0) return;
      var x = 1040 + (1 - k) * 60, y = 230 + i * 210, w = 740, h = 180;
      ctx.save(); ctx.globalAlpha *= k; card(ctx, x, y, w, h, 28);
      ctx.fillStyle = 'rgba(212,175,106,.1)'; rr(ctx, x + 36, y + 40, 100, 100, 24); ctx.fill(); icon(ctx, d[0], x + 86, y + 90, 90);
      txt(ctx, d[1], x + 172, y + 82, { w: 600, s: 36, sp: -.8 }); txt(ctx, d[2], x + 172, y + 130, { w: 400, s: 34, c: C.mut, sp: -.6 });
      check(ctx, x + w - 64, y + h / 2, 24, p(t, a + 1.6 + i * .45, .5));
      ctx.restore();
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 7. qué pasa en la llamada
  var STEPS = [['Miramos', 'tus números'], ['Encontramos', 'qué te frena'], ['Te decimos si la', 'mesa es para vos']];
  function steps(ctx, t) {
    var v = vis(t, 'steps'); if (v <= 0) return; var a = S.steps[0];
    ctx.save(); ctx.globalAlpha = v;
    var kl = eo(p(t, a + .1, .5)); txt(ctx, '06 · EN LA LLAMADA', W / 2, 250 + (1 - kl) * 12, { w: 600, s: 28, a: 'center', c: C.gold, sp: 5, al: kl });
    var kt = eo5(p(t, a + .2, .8)); ctx.save(); ctx.beginPath(); ctx.rect(0, 250, W, 130); ctx.clip(); txt(ctx, 'Lo que vamos a hacer juntos.', W / 2, 360 + (1 - kt) * 120, { w: 700, s: 100, a: 'center' }); ctx.restore();
    var x0 = 420, x1 = 1500, ly = 600, pr = eio(p(t, a + 1, 3.6));
    ctx.strokeStyle = C.line2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(x1, ly); ctx.stroke();
    ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(x0, ly); ctx.lineTo(lerp(x0, x1, pr), ly); ctx.stroke();
    STEPS.forEach(function (s, i) {
      var cx = lerp(x0, x1, i / 2), on = pr >= i / 2 - .001, k = eo5(p(t, a + 1 + i * 1.8, .6));
      ctx.fillStyle = on && k > 0 ? C.gold : '#1a1a1a'; ctx.beginPath(); ctx.arc(cx, ly, 46, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = on ? C.gold : C.line2; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, ly, 46, 0, Math.PI * 2); ctx.stroke();
      txt(ctx, String(i + 1), cx, ly + 15, { w: 700, s: 42, a: 'center', c: on && k > 0 ? '#0a0a0a' : C.dim });
      txt(ctx, s[0], cx, ly + 120 + (1 - k) * 16, { w: 600, s: 40, a: 'center', al: .25 + .75 * k, sp: -.8 }); txt(ctx, s[1], cx, ly + 170 + (1 - k) * 16, { w: 600, s: 40, a: 'center', c: C.mut, al: .25 + .75 * k, sp: -.8 });
    });
    ctx.restore();
  }

  // ------------------------------------------------------------ 8. cierre
  function mark(ctx, x, y, r, t0, t) {
    var k = eo(p(t, t0, .9)); ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = C.gold; ctx.lineWidth = r * .1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r * .5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
    for (var i = 0; i < 8; i++) { var kk = eo5(p(t, t0 + .4 + i * .06, .4)); if (kk <= 0) continue; var an = -Math.PI / 2 + i * Math.PI / 4; ctx.fillStyle = C.gold; ctx.globalAlpha = i % 2 ? .7 : 1; ctx.beginPath(); ctx.arc(Math.cos(an) * r * .9, Math.sin(an) * r * .9, r * (i % 2 ? .1 : .12) * kk, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  function out(ctx, t) {
    var v = vis(t, 'out'); if (v <= 0) return; var a = S.out[0];
    ctx.save(); ctx.globalAlpha = v;
    mark(ctx, W / 2, 280, 80, a + .2, t);
    var k = eo5(p(t, a + .6, .9)); ctx.save(); ctx.beginPath(); ctx.rect(0, 380, W, 160); ctx.clip(); txt(ctx, 'Nos vemos en la llamada.', W / 2, 510 + (1 - k) * 150, { w: 700, s: 120, a: 'center' }); ctx.restore();
    var k2 = eo(p(t, a + 1.3, .6)); txt(ctx, 'Si todavía no lo hiciste, confirmá tu aplicación por WhatsApp.', W / 2, 620 + (1 - k2) * 14, { w: 400, s: 40, a: 'center', c: C.mut, al: k2, sp: -.4 });
    var k3 = eo5(p(t, a + 2, .7)); if (k3 > 0) {
      ctx.save(); ctx.globalAlpha *= k3; var bw = 680, bh = 110, bx = W / 2 - bw / 2, by = 720 + (1 - k3) * 30;
      ctx.fillStyle = C.wa; rr(ctx, bx, by, bw, bh, 55); ctx.fill();
      txt(ctx, 'Confirmar por WhatsApp', W / 2 + 40, by + 70, { w: 600, s: 42, a: 'center', c: '#04210f', sp: -.8 });
      ctx.strokeStyle = '#04210f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(bx + 72, by + 55, 22, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx + 56, by + 72); ctx.lineTo(bx + 50, by + 82); ctx.lineTo(bx + 62, by + 77); ctx.stroke();
      ctx.restore();
    }
    var k4 = eo(p(t, a + 2.6, .6)); txt(ctx, 'LA MESA CHICA', W / 2, 960, { w: 700, s: 26, a: 'center', c: C.dim, sp: 8, al: k4 });
    ctx.restore();
  }

  // ------------------------------------------------------------ fondo y capítulos
  function bg(ctx, t) {
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    var g = ctx.createRadialGradient(W * .5, -100, 0, W * .5, -100, 1300); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var g2 = ctx.createRadialGradient(W * .78, H * .55, 0, W * .78, H * .55, 800); g2.addColorStop(0, 'rgba(212,175,106,.06)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  }
  function chapters(ctx, t) {
    var list = ['call', 'nums', 'prob', 'goal', 'prep', 'steps'], show = Math.min(eo(p(t, 6, .6)), 1 - eo(p(t, 55.6, .5))); if (show <= 0) return;
    ctx.save(); ctx.globalAlpha = show; var x0 = 150, x1 = W - 150, gap = 12, sw = (x1 - x0 - gap * 5) / 6, y = 1000;
    list.forEach(function (s, i) { var a = S[s][0], b = S[s][1] - .2, f = clamp((t - a) / (b - a), 0, 1), x = x0 + i * (sw + gap);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(ctx, x, y, sw, 6, 3); ctx.fill(); if (f > 0) { ctx.fillStyle = '#fff'; rr(ctx, x, y, sw * f, 6, 3); ctx.fill(); } });
    ctx.restore();
  }

  function draw(ctx, t) {
    ctx.save(); bg(ctx, t);
    intro(ctx, t); call(ctx, t); nums(ctx, t); prob(ctx, t); goal(ctx, t); prep(ctx, t); steps(ctx, t); out(ctx, t);
    chapters(ctx, t);
    ctx.restore();
  }
  window.ANIM = { W: W, H: H, DUR: DUR, draw: draw };
})();
