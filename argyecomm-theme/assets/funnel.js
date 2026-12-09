/* Embudo · calculadora de CPA y botón fijo del celu. */
(function () {
  /* calculadora */
  var root = document.querySelector('[data-calc]');
  if (root) {
    var k = function (n) { var el = root.querySelector('[data-k="' + n + '"]'); return Math.max(0, parseFloat(el.value) || 0); };
    var o = function (n, t) { var el = root.querySelector('[data-o="' + n + '"]'); if (el) el.textContent = t; return el; };
    var seg = function (n) { return root.querySelector('[data-s="' + n + '"]'); };
    var ar = function (v) { return '$' + Math.round(v).toLocaleString('es-AR'); };
    var num = function (v, d) { return v.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d }); };
    var calc = function () {
      var price = k('price'), cost = k('cost'), fees = k('fees'), cpa = k('cpa');
      var range = root.querySelector('[data-k="cpa"]');
      range.style.setProperty('--p', (cpa / (parseFloat(range.max) || 1) * 100) + '%');
      var be = price - cost - fees;
      var gain = be - cpa;
      var total = Math.max(price, cost + fees + cpa, 1);
      var w = function (v) { return (Math.max(0, v) / total * 100) + '%'; };
      seg('cost').style.width = w(cost);
      seg('fees').style.width = w(fees);
      seg('ads').style.width = w(cpa);
      seg('gain').style.width = w(gain);
      var lossEl = seg('loss');
      if (gain < 0) { lossEl.style.left = w(price); lossEl.style.width = w(-gain); } else { lossEl.style.width = '0'; }
      seg('pm').style.left = 'calc(' + w(price) + ' - 1px)';
      o('cpa', ar(cpa)); o('cpa2', ar(cpa)); o('cost', ar(cost)); o('fees', ar(fees));
      o('be', be > 0 ? ar(be) : '$0');
      o('gain', ar(Math.abs(gain)));
      o('gainL', gain < 0 ? 'Perdés' : 'Te queda');
      root.querySelector('.legend li:last-child').classList.toggle('neg', gain < 0);
      var v = root.querySelector('[data-o="verdict"]');
      if (be <= 0) { v.textContent = 'Con este precio no hay margen: perdés plata aunque la publicidad sea gratis.'; }
      else if (gain >= 0) { v.textContent = 'Con un CPA de ' + ar(cpa) + ' ganás ' + ar(gain) + ' por venta.'; }
      else { v.textContent = 'Con un CPA de ' + ar(cpa) + ' perdés ' + ar(-gain) + ' en cada venta.'; }
      v.classList.toggle('ok', be > 0 && gain >= 0); v.classList.toggle('bad', be <= 0 || gain < 0);
      o('mpct', price > 0 ? num(Math.max(0, be) / price * 100, 1) + '%' : '–');
      o('beroas', be > 0 ? num(price / be, 2) + 'x' : '–');
      o('roas', cpa > 0 ? num(price / cpa, 2) + 'x' : '–');
    };
    root.addEventListener('input', calc);
    calc();
  }

  /* botón fijo: aparece cuando pasaste el botón del inicio y se esconde sobre la oferta y el cierre */
  var bar = document.querySelector('[data-sticky]');
  if (!bar) return;
  if (!('IntersectionObserver' in window)) { bar.classList.add('on'); return; }
  var st = { hero: false, offer: false, fin: false };
  var upd = function () { var on = st.hero && !st.offer && !st.fin; bar.classList.toggle('on', on); document.body.classList.toggle('sticky-on', on); };
  var watch = function (sel, key, fn) {
    var el = document.querySelector(sel);
    if (!el) return;
    var io = new IntersectionObserver(function (e) { st[key] = fn(e[0]); upd(); }, { threshold: 0.15 });
    io.observe(el);
  };
  watch('[data-hero-cta]', 'hero', function (e) { return !e.isIntersecting && e.boundingClientRect.top < 0; });
  watch('[data-offer]', 'offer', function (e) { return e.isIntersecting; });
  watch('[data-final]', 'fin', function (e) { return e.isIntersecting; });
})();
