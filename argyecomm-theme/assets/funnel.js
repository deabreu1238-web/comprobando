/* Embudo · el botón fijo del celu aparece después del primer botón de compra y se esconde sobre la oferta. */
(function () {
  var bar = document.querySelector('[data-sticky]');
  if (!bar) return;
  var hero = document.querySelector('.f-cta');
  var offer = document.querySelector('.f-offer');
  var final = document.querySelector('.final');
  var heroGone = false, offerIn = false, finalIn = false;
  function upd() { bar.classList.toggle('on', heroGone && !offerIn && !finalIn); }
  if (!('IntersectionObserver' in window)) { bar.classList.add('on'); return; }
  new IntersectionObserver(function (e) { heroGone = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; upd(); }).observe(hero || document.body);
  if (offer) new IntersectionObserver(function (e) { offerIn = e[0].isIntersecting; upd(); }, { threshold: 0.2 }).observe(offer);
  if (final) new IntersectionObserver(function (e) { finalIn = e[0].isIntersecting; upd(); }, { threshold: 0.2 }).observe(final);
})();
