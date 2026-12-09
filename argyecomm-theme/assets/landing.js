/* Ecommerce Argentina · calculadora de CPA (misma cuenta que el diseño "ArgyEcomm Landing"). */
(function () {
  var root = document.querySelector('[data-calc]');
  if (!root) return;

  var out = root.querySelector('[data-out]');
  var meter = root.querySelector('[data-meter]');
  var inputs = root.querySelectorAll('[data-k]');

  function num(n) { return Math.round(Math.abs(n)).toLocaleString('es-AR'); }
  function money(n) { return (n < 0 ? '-' : '') + '$' + num(n); }
  function dec(n) { return (Math.round(n * 100) / 100).toLocaleString('es-AR', { minimumFractionDigits: 2 }); }
  function val(k) {
    var el = root.querySelector('[data-k="' + k + '"]');
    return Math.max(0, Number(el && el.value) || 0);
  }
  function set(k, text) {
    var el = root.querySelector('[data-o="' + k + '"]');
    if (el) el.textContent = text;
  }

  function render() {
    var price = val('price'), cost = val('cost'), fees = val('fees'), cpa = val('cpa');
    var margin = price - cost - fees;
    var profit = margin - cpa;
    var ok = profit >= 0;
    var usePct = margin > 0 ? (cpa / margin) * 100 : (cpa > 0 ? 100 : 0);

    set('cpaTxt', money(cpa));
    set('beCpaTxt', margin > 0 ? money(margin) : '$0');
    set('marginPctTxt', price > 0 ? (Math.round((margin / price) * 1000) / 10).toLocaleString('es-AR') + '% (' + money(margin) + ')' : '—');
    set('beRoasTxt', margin > 0 ? dec(price / margin) + 'x' : '—');
    set('profitTxt', money(profit));
    set('roasTxt', cpa > 0 ? dec(price / cpa) + 'x' : '—');
    set('usePctTxt', Math.round(usePct) + '%');
    set('statusTxt', ok ? 'Rentable por venta' : 'Perdés plata por venta');
    if (meter) meter.style.width = Math.max(2, Math.min(100, usePct)) + '%';
    if (out) out.className = 'out ' + (ok ? 'ok' : 'bad');
  }

  for (var i = 0; i < inputs.length; i++) inputs[i].addEventListener('input', render);
  render();
})();

/* Hero · recorrido animado de los 23 módulos. */
(function () {
  var demo = document.querySelector('[data-hero-demo]');
  if (!demo) return;
  var stage = demo.parentNode;
  var cells = demo.querySelectorAll('.mc');
  var total = cells.length;
  if (!total) return;

  var nowName = demo.querySelector('[data-now]');
  var nowTag = demo.querySelector('[data-now-tag]');
  var nextName = demo.querySelector('[data-next]');
  var nextTag = demo.querySelector('[data-next-tag]');
  var count = demo.querySelector('[data-count]');
  var bar = demo.querySelector('[data-bar]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var names = [];
  for (var i = 0; i < total; i++) names.push(cells[i].getAttribute('data-name') || '');

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function swap(el, text) {
    if (!el || el.textContent === text) return;
    el.textContent = text;
    el.classList.remove('sl');
    void el.offsetWidth;
    el.classList.add('sl');
  }

  var cur = 0;
  function show(idx) {
    cur = idx;
    var last = idx === total - 1;
    for (var k = 0; k < total; k++) {
      var c = cells[k].classList;
      c.toggle('done', k < idx);
      c.toggle('on', k === idx && !last);
      c.toggle('fin', k === total - 1 && last);
    }
    swap(nowName, names[idx]);
    swap(nowTag, 'Actual · ' + pad(idx + 1));
    if (!last) {
      swap(nextName, names[idx + 1]);
      swap(nextTag, 'Siguiente · ' + pad(idx + 2));
    } else {
      swap(nextName, 'Tu ecommerce funcionando');
      swap(nextTag, 'Resultado');
    }
    var done = last ? total : idx;
    if (count) count.textContent = done + ' / ' + total;
    if (bar) bar.style.width = Math.max(4, (done / total) * 100) + '%';
  }

  var timer = null, hovering = false, visible = true;
  function schedule() {
    clearTimeout(timer);
    if (reduce || hovering || !visible || document.hidden) return;
    timer = setTimeout(function () {
      show(cur === total - 1 ? 0 : cur + 1);
      schedule();
    }, cur === total - 1 ? 2600 : 650);
  }

  function indexOf(el) {
    while (el && el !== demo) {
      if (el.classList && el.classList.contains('mc')) {
        for (var j = 0; j < total; j++) if (cells[j] === el) return j;
      }
      el = el.parentNode;
    }
    return -1;
  }
  demo.addEventListener('mouseover', function (e) {
    var j = indexOf(e.target);
    if (j < 0) return;
    hovering = true;
    clearTimeout(timer);
    show(j);
  });
  demo.addEventListener('mouseleave', function () { hovering = false; schedule(); });
  demo.addEventListener('click', function (e) {
    var j = indexOf(e.target);
    if (j >= 0) { show(j); schedule(); }
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) schedule(); else clearTimeout(timer);
    }, { threshold: 0.2 }).observe(stage);
  }
  document.addEventListener('visibilitychange', schedule);

  if (!reduce && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    stage.addEventListener('mousemove', function (e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      stage.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
      stage.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
    });
    stage.addEventListener('mouseleave', function () {
      stage.style.setProperty('--ry', '0deg');
      stage.style.setProperty('--rx', '0deg');
    });
  }

  show(0);
  schedule();
})();

/* Franja de cifras · números animados al entrar en pantalla. */
(function () {
  var box = document.querySelector('.facts');
  if (!box) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var nums = box.querySelectorAll('[data-count]');
  box.classList.add('pre');
  for (var i = 0; i < nums.length; i++) nums[i].textContent = '0';

  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function count(el) {
    var to = Number(el.getAttribute('data-count')) || 0;
    var dur = to > 5 ? 1400 : 900;
    var t0 = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      el.textContent = String(Math.round(to * ease(p)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var played = false;
  function run() {
    if (played) return;
    played = true;
    box.classList.remove('pre');
    box.classList.add('go');
    for (var j = 0; j < nums.length; j++) count(nums[j]);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { io.disconnect(); run(); }
    }, { threshold: 0.6 });
    io.observe(box);
  } else {
    run();
  }
})();

/* Aparición de los contenedores al scrollear (funciona en cualquier navegador). */
(function () {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    var root = document.documentElement;
    function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

    var items = [];
    function add(els, variant, step, base) {
      els.forEach(function (el, i) {
        if (el.classList.contains('fx')) return;
        el.classList.add('fx');
        if (variant) el.classList.add(variant);
        el.style.setProperty('--d', ((base || 0) + i * (step || 0)).toFixed(2) + 's');
        items.push(el);
      });
    }

    // los más específicos primero; add() ignora lo que ya fue marcado
    add(all('.stage'), 'fx-z', 0, 0.15);
    add(all('.build > .card'), 'fx-z', 0.12, 0);
    add(all('.two > *:first-child'), 'fx-l', 0, 0);
    add(all('.two > *:last-child'), 'fx-r', 0, 0.12);
    add(all('.stp'), 'fx-r', 0, 0);
    add(all('.faq > .q'), '', 0.07, 0);
    add(all('.final'), 'fx-z', 0, 0);
    add(all('.final > *'), '', 0.12, 0.2);
    add(all('.calc'), 'fx-z', 0, 0);
    add(all('.calc > div:first-child'), 'fx-l', 0, 0.15);
    add(all('.calc > .out'), 'fx-r', 0, 0.25);
    add(all('.rv:not(.build):not(.two):not(.faq)'), '', 0, 0);
    if (!items.length) return;

    root.classList.add('js-fx');

    function reveal(el) {
      el.classList.add('in');
      var wait = 1400 + (parseFloat(el.style.getPropertyValue('--d')) || 0) * 1000;
      setTimeout(function () {
        el.classList.remove('fx', 'fx-l', 'fx-r', 'fx-z', 'in');
        el.style.removeProperty('--d');
      }, wait);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting && e.boundingClientRect.top >= 0) return;
        io.unobserve(e.target);
        reveal(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });

    // respaldo para navegadores sin animaciones atadas al scroll: barra de lectura y parallax del fondo
    var hasTimeline = window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
    if (!hasTimeline) {
      var sp = document.querySelector('.sp');
      var orbs = all('.o1, .o2, .o3, .o4');
      var cfg = [[60, 360], [-80, -300], [120, 240], [-100, -260]];
      if (sp) sp.classList.add('sp-js');
      var ticking = false;
      var upd = function () {
        ticking = false;
        var max = Math.max(1, root.scrollHeight - window.innerHeight);
        var p = Math.min(1, Math.max(0, (window.pageYOffset || root.scrollTop) / max));
        if (sp) sp.style.transform = 'scaleX(' + p.toFixed(4) + ')';
        for (var k = 0; k < orbs.length; k++) {
          var c = cfg[k] || [0, 0];
          orbs[k].style.translate = (c[0] * p).toFixed(1) + 'px ' + (c[1] * p).toFixed(1) + 'px';
        }
      };
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(upd); }
      }, { passive: true });
      upd();
    }
  } catch (err) {
    document.documentElement.classList.remove('js-fx');
    var left = document.querySelectorAll('.fx');
    for (var n = 0; n < left.length; n++) left[n].classList.remove('fx', 'fx-l', 'fx-r', 'fx-z', 'in');
  }
})();
