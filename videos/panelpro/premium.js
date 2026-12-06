// Capa "premium" compartida por los anuncios de PanelPro Ads:
// fondos con luz y profundidad, celular realista con sombra y reflejo, y cámara que respira.
(function () {
  'use strict';
  var W = 1080, H = 1920;
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function eo5(x) { return 1 - Math.pow(1 - x, 5); }
  function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function isLight(c) {
    var m = /^#([0-9a-f]{6})$/i.exec(c); if (!m) return false; var n = parseInt(m[1], 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) > 170;
  }
  var grids = {};
  function grid(light) {
    var k = light ? 'l' : 'd'; if (grids[k]) return grids[k];
    var c = document.createElement('canvas'); c.width = 48; c.height = 48; var x = c.getContext('2d');
    x.fillStyle = light ? 'rgba(11,13,17,.07)' : 'rgba(255,255,255,.075)'; x.beginPath(); x.arc(24, 24, 1.8, 0, 7); x.fill();
    return (grids[k] = c);
  }
  // Fondo con luz principal que se mueve despacio, contraluz, trama fina de puntos y viñeta.
  function bg(ctx, col, t) {
    if (t == null) t = PRE.t || 0;
    var light = isLight(col);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = col; ctx.fillRect(0, 0, W, H);
    var lx = W * (.22 + .16 * Math.sin(t * .35)), ly = H * (.14 + .06 * Math.cos(t * .27));
    var g = ctx.createRadialGradient(lx, ly, 0, lx, ly, H * .8);
    g.addColorStop(0, light ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.17)'); g.addColorStop(.55, light ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var g2 = ctx.createRadialGradient(W * .95, H * .98, 0, W * .95, H * .98, H * .7);
    g2.addColorStop(0, light ? 'rgba(43,77,255,.10)' : 'rgba(0,0,0,.42)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    ctx.save(); var off = (t * 6) % 48; ctx.translate(0, -off); ctx.fillStyle = ctx.createPattern(grid(light), 'repeat'); ctx.globalAlpha = .9; ctx.fillRect(0, 0, W, H + 48); ctx.restore();
    var v = ctx.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .45, H * .78);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, light ? 'rgba(0,0,0,.12)' : 'rgba(0,0,0,.5)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  // Celular: dibuja la pantalla completa (1080x1920) en una capa aparte y la monta en un teléfono flotando.
  var oc = null;
  function phone(ctx, lt, fn, o) {
    o = o || {};
    if (!oc) { oc = document.createElement('canvas'); oc.width = W; oc.height = H; }
    var x = oc.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); fn(x); x.restore();
    var k = eo5(clamp(lt / .7, 0, 1)), s = o.s || .76, pw = W * s, ph = H * s, bz = 20, R = 112;
    var cx = o.cx || W / 2, cy = (o.cy || 1085) + (1 - k) * 700 + Math.sin(lt * 1.3) * 7;
    var rot = (o.rot != null ? o.rot : -.04) * (1 - .25 * Math.sin(lt * .8)) + (1 - k) * .12;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    // sombra de contacto + sombra larga
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 110; ctx.shadowOffsetX = 30; ctx.shadowOffsetY = 70;
    ctx.fillStyle = '#08090b'; rr(ctx, -pw / 2 - bz, -ph / 2 - bz, pw + bz * 2, ph + bz * 2, R + bz); ctx.fill(); ctx.restore();
    // canto de metal
    var m = ctx.createLinearGradient(-pw / 2, -ph / 2, pw / 2, ph / 2);
    m.addColorStop(0, '#9aa1ab'); m.addColorStop(.3, '#2a2d33'); m.addColorStop(.6, '#5c626c'); m.addColorStop(1, '#1b1d21');
    ctx.strokeStyle = m; ctx.lineWidth = 7; rr(ctx, -pw / 2 - bz + 3, -ph / 2 - bz + 3, pw + bz * 2 - 6, ph + bz * 2 - 6, R + bz - 3); ctx.stroke();
    // botones laterales
    ctx.fillStyle = '#3a3e45'; rr(ctx, pw / 2 + bz - 2, -ph * .22, 9, 150, 4); ctx.fill(); rr(ctx, -pw / 2 - bz - 7, -ph * .28, 9, 90, 4); ctx.fill(); rr(ctx, -pw / 2 - bz - 7, -ph * .16, 9, 90, 4); ctx.fill();
    // pantalla
    ctx.save(); rr(ctx, -pw / 2, -ph / 2, pw, ph, R); ctx.clip(); ctx.drawImage(oc, -pw / 2, -ph / 2, pw, ph);
    // isla
    ctx.fillStyle = '#000'; rr(ctx, -95, -ph / 2 + 24, 190, 56, 28); ctx.fill();
    // reflejo del vidrio
    var gl = ctx.createLinearGradient(-pw / 2, -ph / 2, pw * .1, ph * .1);
    gl.addColorStop(0, 'rgba(255,255,255,.13)'); gl.addColorStop(.45, 'rgba(255,255,255,.03)'); gl.addColorStop(.46, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl; ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    ctx.restore();
    ctx.restore();
  }
  // Cámara que respira: leve acercamiento continuo dentro de cada escena.
  function push(ctx, lt, len, amt) { var s = 1 + (amt || .03) * clamp(lt / len, 0, 1); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2); }
  var PRE = window.PRE = { bg: bg, phone: phone, push: push, isLight: isLight, t: 0 };
})();
