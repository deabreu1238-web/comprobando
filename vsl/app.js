// La Mesa Chica · landing del VSL y página de gracias: video, píxel de Meta, casos, antes/después, formulario por pasos y envío a Netlify.
(function () {
  'use strict';
  var M = window.MESA || {};
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var y = $('y'); if (y) y.textContent = new Date().getFullYear();

  // ---------- píxel de Meta (solo si cargaste el ID en config.js)
  var pixel = String(M.pixel || '').replace(/\D/g, '');
  if (pixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', pixel); fbq('track', 'PageView');
  }
  var track = function (ev, data) { try { if (window.fbq) fbq('track', ev, data || {}); } catch (e) {} };

  // ---------- video (sirve para la landing y para la página de gracias)
  var embed = function (box, stage, url, formato, poster) {
    if (!box) return false;
    url = String(url || '').trim();
    var vert = formato === '9:16';
    box.className = 'player ' + (vert ? 'v' : 'h'); if (vert && stage) stage.classList.add('v');
    var yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/), vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    var src = yt ? 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?rel=0&modestbranding=1&playsinline=1'
      : vm ? 'https://player.vimeo.com/video/' + vm[1] + '?title=0&byline=0&portrait=0' : '';
    if (src) {
      var f = document.createElement('iframe'); f.src = src; f.title = 'Video de La Mesa Chica'; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true;
      box.innerHTML = ''; box.appendChild(f); return true;
    }
    if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) {
      var v = document.createElement('video'); v.src = url; v.controls = true; v.playsInline = true; v.preload = 'metadata'; if (poster) v.poster = poster;
      v.addEventListener('play', function () { track('ViewContent'); }, { once: true });
      box.innerHTML = ''; box.appendChild(v); return true;
    }
    return false;
  };

  // ---------- política de privacidad: contacto desde config.js
  if (document.body.dataset.page === 'privacidad') {
    var mail = String(M.email || '').trim(), wnum = String(M.whatsapp || '').replace(/\D/g, '');
    ['contacto', 'contacto2'].forEach(function (id) {
      var box = $(id); if (!box) return;
      if (mail) { box.textContent = ''; var a = document.createElement('a'); a.href = 'mailto:' + mail; a.textContent = mail; box.appendChild(a); }
      else if (wnum) { box.textContent = ''; var w = document.createElement('a'); w.href = 'https://wa.me/' + wnum; w.textContent = 'nuestro WhatsApp (+' + wnum + ')'; box.appendChild(w); }
    });
    return;
  }

  // ---------- piezas compartidas
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  var PREV = !!M.preview;
  var renderCasos = function () {
    var casos = Array.isArray(M.testimonios) ? M.testimonios.filter(function (t) { return t && (t.texto || t.foto); }) : [];
    var grid = $('casesGrid');
    if (grid && (casos.length || PREV)) {
      if (casos.length) casos.forEach(function (t) {
        var c = el('article', 'case');
        if (t.foto) { var im = el('img'); im.src = t.foto; im.alt = 'Caso de ' + (t.nombre || 'un alumno'); im.loading = 'lazy'; c.appendChild(im); }
        var ct = el('div', 'ct'); ct.appendChild(el('span', 'stars', '★★★★★'));
        if (t.texto) ct.appendChild(el('q', '', t.texto));
        var who = el('div', 'who'); who.appendChild(el('b', '', t.nombre || 'Alumno')); if (t.panel) who.appendChild(el('span', '', t.panel)); ct.appendChild(who);
        c.appendChild(ct); grid.appendChild(c);
      });
      else { for (var i = 0; i < 3; i++) { var p = el('div', 'case ph'); p.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#ffc83d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/></svg>'; p.appendChild(el('b', '', 'Caso real de un alumno')); p.appendChild(el('span', '', 'Captura de resultados + lo que dice, con su permiso.')); grid.appendChild(p); } $('casesNote').hidden = false; }
      $('casos').hidden = false;
    }
  };

  // ---------- página de gracias
  if (document.body.dataset.page === 'gracias') {
    track('Lead');
    var q = new URLSearchParams(location.search), full = (q.get('n') || '').trim(), nombre = full.split(/\s+/)[0];
    var wa = String(M.whatsapp || '').replace(/\D/g, '');
    if (nombre) $('hola').textContent = '¡Listo, ' + nombre + '!';
    if (wa || PREV) {
      var datos = { nombre: full || 'un dueño de panel', facturacion: q.get('f') || '-', pauta: q.get('p') || '-', lineas: q.get('l') || '-', freno: q.get('fr') || '-' };
      var plantilla = M.mensajeWhatsApp || '[LA MESA CHICA] Hola Fran! Soy {nombre}, recién apliqué a la mentoría desde la web y quiero confirmar mi aplicación.';
      var msg = plantilla.replace(/\{(\w+)\}/g, function (m, k) { return datos[k] != null ? datos[k] : m; });
      var link = wa ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg) : '#';
      $('wa').href = link; $('wa2').href = link;
      document.body.classList.add('has-wa');
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { $('stickWa').classList.toggle('on', !e[0].isIntersecting && e[0].boundingClientRect.top < 0); }).observe($('wa'));
    } else {
      $('step2t').textContent = 'Te escribimos';
      $('h2wa').textContent = 'Recibimos tu aplicación.';
      $('leadwa').textContent = 'La revisamos a mano y, si tu panel encaja, te escribimos por WhatsApp para coordinar la llamada. Tené el celular a mano.';
    }
    var gv = String(M.videoGracias || '').trim();
    if (embed($('gplayer'), $('gstage'), gv, M.formatoGracias, M.videoGraciasPortada) || PREV) $('gvideo').hidden = false;
    renderCasos();
    return;
  }

  // ---------- cupos, casos y mentor (salen de config.js; lo vacío no se muestra)
  var movil = M.videoMovil && window.matchMedia && matchMedia('(max-width: 700px)').matches;
  embed($('player'), $('stage'), movil ? M.videoMovil : M.video, movil ? (M.formatoMovil || '9:16') : M.formato, movil ? M.videoMovilPortada : M.videoPortada);
  renderCasos();
  var cupos = parseInt(M.cupos, 10);
  if (cupos > 0) { document.querySelectorAll('[data-cn]').forEach(function (e) { e.textContent = cupos; }); document.querySelectorAll('[data-cupos]').forEach(function (e) { e.hidden = false; }); }

  var mt = M.mentor || {};
  if ($('mentor') && (mt.nombre || PREV || (Array.isArray(mt.datos) && mt.datos.length))) {
    var ph = $('mPhoto');
    if (mt.foto) { var mi = el('img'); mi.src = mt.foto; mi.alt = mt.nombre || 'Mentor'; mi.loading = 'lazy'; ph.appendChild(mi); }
    else { var pp = el('div', 'ph'); pp.innerHTML = '<svg viewBox="0 0 40 40"><use href="#mark"/></svg>'; pp.appendChild(el('span', '', PREV ? 'Tu foto va acá' : '')); ph.appendChild(pp); }
    ph.appendChild(el('span', 'tagm', 'Tu mentor'));
    $('mRole').textContent = mt.rol || 'Fundador y mentor de La Mesa Chica';
    $('mName').textContent = mt.nombre || (PREV ? 'Tu nombre' : 'Quién te va a enseñar');
    $('mStory').textContent = mt.historia || (PREV ? 'Acá va tu historia en 3 o 4 líneas: cómo empezaste, qué manejaste en pauta y por qué armaste La Mesa Chica. La cargás en config.js.' : '');
    var datos = Array.isArray(mt.datos) && mt.datos.length ? mt.datos : (PREV ? [['+X años', 'manejando pauta'], ['+USD X', 'invertidos para clientes'], ['+30', 'dueños en la mesa']] : []);
    datos.slice(0, 3).forEach(function (d) { var b = el('div'); b.appendChild(el('b', '', d[0])); b.appendChild(el('span', '', d[1] || '')); $('mData').appendChild(b); });
    if (!mt.foto && !PREV) $('mentor').classList.add('nophoto');
    $('mentor').hidden = false;
  }

  // ---------- antes y después
  var D = {
    before: { st: ['bad', '3 alertas'], k: [['Líneas activas', '2 de 5', '3 caídas', 'bad-t'], ['Campañas', '14', 'sin orden', 'bad-t'], ['Creativos', '9', 'sin ganador', 'bad-t'], ['Decisiones', 'A ojo', 'sin datos', 'bad-t']],
      line: 'M0 120 L36 112 L72 126 L108 104 L144 122 L180 110 L216 128 L252 106 L288 124 L324 112 L360 126 L400 116', col: '#ff5a54',
      ln: [['Línea 1', 'Sin conexión', 0], ['Línea 2', 'En línea', 1], ['Línea 3', 'Sin conexión', 0], ['Línea 4', 'En línea', 1], ['Línea 5', 'Sin conexión', 0]] },
    after: { st: ['good', 'Todo en orden'], k: [['Líneas activas', '5 de 5', 'operando', 'good-t'], ['Campañas', '3', 'por objetivo', 'good-t'], ['Creativos', '1 ganador', 'escalando', 'good-t'], ['Decisiones', 'Con datos', 'todos los días', 'good-t']],
      line: 'M0 132 L36 126 L72 128 L108 114 L144 108 L180 96 L216 90 L252 74 L288 66 L324 50 L360 38 L400 22', col: '#34e3a0',
      ln: [['Línea 1', 'En línea', 1], ['Línea 2', 'En línea', 1], ['Línea 3', 'En línea', 1], ['Línea 4', 'En línea', 1], ['Línea 5', 'Respaldo', 1]] }
  };
  var dash = function (d, id) {
    var grid = [40, 80, 120].map(function (g) { return '<path d="M0 ' + g + 'H400" stroke="rgba(255,255,255,.06)" vector-effect="non-scaling-stroke"/>'; }).join('');
    return '<div class="dtop"><b>Tu panel · hoy</b><span class="st ' + d.st[0] + '"><i></i>' + d.st[1] + '</span></div>' +
      '<div class="kpis">' + d.k.map(function (k) { return '<div class="k"><small>' + k[0] + '</small><b>' + k[1] + '</b><span class="' + k[3] + '">' + k[2] + '</span></div>'; }).join('') + '</div>' +
      '<div class="drow"><div class="chart"><small>Conversaciones por día</small><svg viewBox="0 0 400 150" preserveAspectRatio="none"><defs><linearGradient id="f' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + d.col + '" stop-opacity=".28"/><stop offset="1" stop-color="' + d.col + '" stop-opacity="0"/></linearGradient></defs>' + grid +
      '<path d="' + d.line + ' V150 H0Z" fill="url(#f' + id + ')"/><path d="' + d.line + '" fill="none" stroke="' + d.col + '" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div>' +
      '<div class="lines"><small>Líneas de WhatsApp</small>' + d.ln.map(function (l) { var c = l[2] ? 'var(--green)' : 'var(--red)'; return '<div class="ln"><i style="background:' + c + '"></i>' + l[0] + '<em style="color:' + c + '">' + l[1] + '</em></div>'; }).join('') + '</div></div>';
  };
  var ba = $('ba');
  if (ba) {
    $('dB').innerHTML = dash(D.before, 'b'); $('dA').innerHTML = dash(D.after, 'a');
    var range = $('baR'), touched = false;
    var setP = function (p) { p = Math.max(0, Math.min(100, p)); ba.style.setProperty('--p', p + '%'); range.value = Math.round(p); };
    var fromX = function (x) { var r = ba.getBoundingClientRect(); setP((x - r.left) / r.width * 100); };
    var drag = false, sx = 0, sy = 0, decided = false;
    ba.addEventListener('pointerdown', function (e) { touched = true; drag = true; decided = e.pointerType === 'mouse'; sx = e.clientX; sy = e.clientY; if (decided) fromX(e.clientX); });
    ba.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (!decided) { if (Math.abs(e.clientX - sx) > 6 && Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy)) decided = true; else if (Math.abs(e.clientY - sy) > 8) { drag = false; return; } }
      if (decided) fromX(e.clientX);
    });
    addEventListener('pointerup', function () { drag = false; });
    ba.addEventListener('click', function (e) { fromX(e.clientX); });
    range.addEventListener('input', function () { touched = true; setP(+range.value); });
    ba.tabIndex = 0; ba.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); touched = true; setP(+range.value + (e.key === 'ArrowLeft' ? -5 : 5)); } });
    // una pasada sola para mostrar que se puede arrastrar
    if ('IntersectionObserver' in window && !reduce) {
      var bo = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; bo.disconnect();
        var t0 = performance.now(), keys = [50, 82, 22, 58];
        (function step(t) { if (touched) return; var k = Math.min(1, (t - t0) / 2600), seg = Math.min(2, Math.floor(k * 3)), f = k * 3 - seg, e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; setP(keys[seg] + (keys[seg + 1] - keys[seg]) * e); if (k < 1) requestAnimationFrame(step); })(t0);
      }, { threshold: .6 });
      setTimeout(function () { bo.observe(ba); }, 300);
    }
  }

  // ---------- barra fija en el celular
  var stick = $('stick'), formSec = $('aplicar'), under = document.querySelector('.under');
  if (stick && 'IntersectionObserver' in window) {
    var pastHero = false, inForm = false, upd = function () { stick.classList.toggle('on', pastHero && !inForm); };
    new IntersectionObserver(function (e) { pastHero = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; upd(); }).observe(under);
    new IntersectionObserver(function (e) { inForm = e[0].isIntersecting; upd(); }, { rootMargin: '0px 0px -25% 0px' }).observe(formSec);
  }

  // ---------- formulario por pasos
  var form = $('form'); if (!form) return;
  var steps = form.querySelectorAll('.fs'), prog = $('prog').children, send = $('send'), back = $('back'), err = $('err'), cur = 0, LAST = steps.length - 1;
  var label = function () { send.innerHTML = cur === LAST ? 'Enviar mi aplicación' : 'Siguiente <svg><use href="#arrow"/></svg>'; };
  var show = function (i) {
    cur = i; steps.forEach(function (s, j) { s.classList.toggle('cur', j === i); });
    Array.prototype.forEach.call(prog, function (p, j) { p.classList.toggle('on', j <= i); });
    back.hidden = i === 0; err.hidden = true; label();
    var top = form.getBoundingClientRect().top; if (top < 70) form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  var check = function (s) {
    var ok = true, first = null;
    s.querySelectorAll('input[type=text][required],input[type=tel][required]').forEach(function (el) { el.classList.add('touched'); if (!el.value.trim() || (el.type === 'tel' && el.value.replace(/\D/g, '').length < 8)) { ok = false; el.classList.add('miss'); first = first || el; } else el.classList.remove('miss'); });
    s.querySelectorAll('[role=radiogroup]').forEach(function (g) { var has = g.querySelector('input:checked'); g.classList.toggle('miss', !has); if (!has) { ok = false; first = first || g.querySelector('input'); } });
    if (!ok) { err.textContent = 'Completá lo marcado para seguir.'; err.hidden = false; if (first) first.focus({ preventScroll: true }); }
    return ok;
  };
  form.addEventListener('input', function (e) { var g = e.target.closest('[role=radiogroup]'); if (g) g.classList.remove('miss'); if (e.target.classList) e.target.classList.remove('miss'); });
  back.addEventListener('click', function () { if (cur > 0) show(cur - 1); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!check(steps[cur])) return;
    if (cur < LAST) { show(cur + 1); return; }
    send.disabled = true; send.textContent = 'Enviando…';
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        var val = function (n) { var e = form.querySelector('[name="' + n + '"]:checked') || form.querySelector('[name="' + n + '"]'); return e ? e.value : ''; };
        var next = 'gracias.html?' + new URLSearchParams({ n: $('nombre').value.trim(), f: val('facturacion'), p: val('pauta'), l: val('lineas'), fr: val('freno') }).toString();
        try { location.href = next; } catch (x) {}
        // si el navegador no deja cambiar de página (por ejemplo, dentro de una vista previa), mostramos la confirmación acá mismo
        setTimeout(function () {
          var box = el('div', 'sent'), a = el('a', 'btn', 'Continuar'); a.href = next;
          box.appendChild(el('b', '', '¡Aplicación enviada!')); box.appendChild(el('p', '', 'Tocá continuar para ver el último paso.')); box.appendChild(a);
          form.innerHTML = ''; form.appendChild(box);
        }, 1500);
      })
      .catch(function () { send.disabled = false; label(); err.textContent = 'No se pudo enviar. Revisá tu conexión y probá de nuevo.'; err.hidden = false; });
  });
  label();
})();
