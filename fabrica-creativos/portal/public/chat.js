(function () {
  var $ = function (i) { return document.getElementById(i); }, code = decodeURIComponent(location.hash.slice(1)), A = null, M = [], busy = false, K = '';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function api(b) { b.codigo = code; return fetch('api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(function (r) { return r.json().catch(function () { return { error: 'reintentar' }; }); }, function () { return { error: 'red' }; }); }
  function wa(t) { return 'https://wa.me/' + A.agencia.w + '?text=' + encodeURIComponent(t); }
  function keep() { try { sessionStorage.setItem(K, JSON.stringify(M.slice(-24))); } catch (e) {} }
  function pass(sum) { var h = el('div', 'h'); h.append(el('p', '', A.agencia.w ? 'Esto lo tiene que ver una persona del equipo.' : 'Esto lo tiene que ver una persona del equipo. Escribile por donde hablan siempre.')); if (A.agencia.w) { var a = el('a', '', 'Mandárselo por WhatsApp'); a.href = wa(A.cliente + ': ' + sum); a.target = '_blank'; a.rel = 'noopener'; h.append(a); } return h; }
  function draw() {
    var m = $('m'); m.textContent = '';
    if (!M.length) { m.append(el('h1', '', 'Hola, ' + A.cliente), el('p', '', 'Preguntá por tus anuncios, la grabación o cualquier duda. Si hace falta, te paso con el equipo' + (A.agencia.h ? ' (' + A.agencia.h + ')' : '') + '.')); var s = el('div', 'sg'); A.sugerencias.forEach(function (t) { var b = el('button', '', t); b.type = 'button'; b.onclick = function () { send(t); }; s.append(b); }); m.append(s); return; }
    M.forEach(function (x) { m.append(el('div', x.role === 'user' ? 'u' : 'b', x.content)); if (x.pasar) m.append(pass(x.pasar)); }); if (busy) m.append(el('div', 'b w', 'Escribiendo')); scrollTo(0, document.body.scrollHeight);
  }
  var ERR = { minuto: 'Van muchos mensajes seguidos. Esperá un minuto y probá de nuevo.', dia: 'Llegamos al máximo de consultas por hoy. Escribile al equipo y te contestan ellos.', red: 'No hay conexión. Fijate internet y probá de nuevo.', sin_clave: 'El asistente no está disponible en este momento. Escribile al equipo y te contestan ellos.' };
  function send(t) {
    t = t.trim(); if (!t || busy) return; busy = true; $('s').disabled = true; $('q').value = ''; size(); M.push({ role: 'user', content: t }); draw();
    api({ mensajes: M.filter(function (x) { return !x.err; }).map(function (x) { return { role: x.role, content: x.content }; }) }).then(function (r) { busy = false; $('s').disabled = false; if (r.error) { if (r.error === 'codigo') return gate(true); M.push({ role: 'assistant', err: 1, content: ERR[r.error] || 'No pude contestar. Probá de nuevo en un momento.', pasar: r.error === 'dia' || r.error === 'sin_clave' ? t : '' }); } else M.push({ role: 'assistant', content: r.respuesta || 'No tengo esa información.', pasar: r.pasar || !r.respuesta ? r.resumen || t : '' }); keep(); draw(); $('q').focus(); });
  }
  function size() { var q = $('q'); q.style.height = 'auto'; q.style.height = Math.min(160, q.scrollHeight + 2) + 'px'; }
  function gate(bad) { $('m').hidden = $('f').hidden = true; $('wa').hidden = true; $('g').hidden = false; if (bad) $('ge').textContent = 'Ese código no funciona. Pedile el link nuevo a tu agencia.'; $('c').focus(); }
  function ink(c) { var n = parseInt(c.slice(1), 16), f = function (v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, l = .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); return l > .18 ? '#111' : '#fff'; }
  function start() {
    if (!code) return gate(false);
    api({ entrar: true }).then(function (r) {
      if (r.error === 'codigo') return gate(true); if (r.error) { $('g').hidden = true; $('m').hidden = false; $('m').textContent = ''; $('m').append(el('h1', '', 'No se pudo abrir'), el('p', '', ERR[r.error] || 'Probá de nuevo en un momento.')); return; }
      A = r; K = 'chat-' + r.cliente; $('g').hidden = true; $('m').hidden = $('f').hidden = false; $('ag').textContent = r.agencia.n; document.title = r.agencia.n + ': tu asistente'; if (/^#[0-9a-f]{6}$/i.test(r.color)) { document.documentElement.style.setProperty('--a', r.color); document.documentElement.style.setProperty('--o', ink(r.color)); }
      if (r.agencia.w) { $('wa').hidden = false; $('wa').href = wa('Hola, soy ' + r.cliente + '.'); } try { M = JSON.parse(sessionStorage.getItem(K)) || []; } catch (e) { M = []; } draw(); $('q').focus();
    });
  }
  $('f').onsubmit = function (e) { e.preventDefault(); send($('q').value); }; $('q').oninput = size; $('q').onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send($('q').value); } };
  $('g').onsubmit = function (e) { e.preventDefault(); code = $('c').value.trim(); if (code) { history.replaceState(null, '', '#' + encodeURIComponent(code)); start(); } }; addEventListener('hashchange', function () { var h = decodeURIComponent(location.hash.slice(1)); if (h !== code) { code = h; M = []; start(); } }); start();
})();
