// La Mesa Chica · landing del VSL: video, píxel de Meta, barra fija y envío del formulario a Netlify.
(function () {
  'use strict';
  var M = window.MESA || {};
  var $ = function (id) { return document.getElementById(id); };
  var y = $('y'); if (y) y.textContent = new Date().getFullYear();

  // ---------- píxel de Meta (solo si cargaste el ID en config.js)
  var pixel = String(M.pixel || '').replace(/\D/g, '');
  if (pixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', pixel); fbq('track', 'PageView');
  }
  var track = function (ev, data) { try { if (window.fbq) fbq('track', ev, data || {}); } catch (e) {} };

  // ---------- página de gracias
  if (document.body.dataset.page === 'gracias') {
    track('Lead');
    var q = new URLSearchParams(location.search), nombre = (q.get('n') || '').trim().split(/\s+/)[0];
    if (nombre) $('hola').textContent = '¡Listo, ' + nombre + '!';
    var wa = String(M.whatsapp || '').replace(/\D/g, '');
    if (wa) {
      var msg = 'Hola! Soy ' + (q.get('n') || '') + ', recién apliqué a La Mesa Chica desde la web.';
      $('wa').href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg.replace('Soy , ', ''));
      $('waBox').hidden = false;
    }
    return;
  }

  // ---------- video
  var box = $('player'), url = String(M.video || '').trim();
  if (box) {
    box.className = 'player ' + (M.formato === '9:16' ? 'v' : 'h');
    var yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/), vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    var src = yt ? 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?rel=0&modestbranding=1&playsinline=1'
      : vm ? 'https://player.vimeo.com/video/' + vm[1] + '?title=0&byline=0&portrait=0' : '';
    if (src) {
      var f = document.createElement('iframe'); f.src = src; f.title = 'Video de La Mesa Chica'; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; f.loading = 'eager';
      box.innerHTML = ''; box.appendChild(f);
    } else if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) {
      var v = document.createElement('video'); v.src = url; v.controls = true; v.playsInline = true; v.preload = 'metadata';
      v.addEventListener('play', function () { track('ViewContent'); }, { once: true });
      box.innerHTML = ''; box.appendChild(v);
    }
  }

  // ---------- barra fija en el celular: aparece después del video y se esconde en el formulario
  var stick = $('stick'), formSec = $('aplicar'), under = document.querySelector('.under');
  if (stick && 'IntersectionObserver' in window) {
    var pastHero = false, inForm = false, upd = function () { stick.classList.toggle('on', pastHero && !inForm); };
    var oh = new IntersectionObserver(function (e) { pastHero = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; upd(); }); oh.observe(under);
    var of = new IntersectionObserver(function (e) { inForm = e[0].isIntersecting; upd(); }, { rootMargin: '0px 0px -30% 0px' }); of.observe(formSec);
  }

  // ---------- formulario
  var form = $('form'), err = $('err'), send = $('send');
  if (!form) return;
  form.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.add('touched'); if (form.checkValidity()) err.hidden = true; });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      Array.prototype.forEach.call(form.elements, function (el) { if (el.classList) el.classList.add('touched'); });
      err.textContent = 'Completá los campos marcados para poder enviarla.'; err.hidden = false;
      var bad = form.querySelector(':invalid'); if (bad) { bad.focus(); bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      return;
    }
    send.disabled = true; send.textContent = 'Enviando…';
    var body = new URLSearchParams(new FormData(form)).toString();
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
      .then(function (r) { if (!r.ok) throw new Error(r.status); location.href = 'gracias.html?n=' + encodeURIComponent($('nombre').value.trim()); })
      .catch(function () {
        send.disabled = false; send.textContent = 'Enviar mi aplicación';
        err.textContent = 'No se pudo enviar. Revisá tu conexión y probá de nuevo.'; err.hidden = false;
      });
  });
})();
