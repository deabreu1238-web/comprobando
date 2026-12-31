/* El marco: barra lateral, barra de arriba, panel de la derecha y navegación. */
const V = { vista: 'mapa', p: L.leer('p', null), e: L.leer('e', 'partida') }, SITIO = window.RAMAL || null;
const proy = () => S.proyectos[V.p] || null, SOLA = f => ['form', 'num', 'lista'].includes(f.tipo);
const NAV = [['radar', 'Radar'], ['embudos', 'Embudos'], ['metodo', 'Mi método'], ['clases', 'Clases'], ...(SITIO ? [['conexiones', 'Conexiones'], ['cuenta', 'Cuenta']] : [])], VISTAS = ['mapa', 'nuevo', ...NAV.map(n => n[0])];
const FASES = [['Decidir', 0, 5], ['Construir', 5, 10], ['Vender', 10, 14]];
const salvar = p => guardar('proyectos', p);
const poner = (p, id, r, o) => { ponerEn(p, id, r, o); salvar(p); };

/* ---------- trabajo en vivo: qué está haciendo cada agente ahora mismo ---------- */
const VIVO = {}, FAS = { investiga: 'Investiga', escribe: 'Escribe', revisa: 'Revisa', corrige: 'Corrige', lista: 'Listo', falla: 'Falló' };
function enVivo(ev) { if (['lista', 'falla'].includes(ev.f)) { delete VIVO[ev.e]; const p = S.proyectos[VIVO_P]; if (p) { anotar(p, ev.e, ev.f === 'falla' ? 'No pudo terminar' : 'Entregó', { nota: ev.nota ?? null }); salvar(p); } if (V.p === VIVO_P && !ocupado()) pintar(); else pintarVivo(); return; } const v = VIVO[ev.e] ||= { t0: Date.now(), L: [] }; Object.assign(v, { f: ev.f, m: ev.m, x: ev.x }); if (v.L[0] !== ev.m) v.L.unshift(ev.m); if (ev.l) v.l = ev.l; pintarVivo(); }
let VIVO_P = null; const limpiarVivo = () => { for (const k in VIVO) delete VIVO[k]; };

const NEST = { vacia: 'sin empezar', propuesta: 'para revisar', lista: 'aprobada', vieja: 'desactualizada', va: 'trabajando' };
const estAhora = (p, id) => VIVO[id] && VIVO_P === p.id ? 'va' : estado(p, id);
const luzE = s => `<svg class="luz s-${s}" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">${s === 'lista' ? '<circle cx="8" cy="8" r="7" class="r"/><path d="M5 8.2 7.2 10.4 11.2 6"/>' : s === 'propuesta' ? '<circle cx="8" cy="8" r="6.25"/><circle cx="8" cy="8" r="3" class="r"/>' : s === 'va' ? '<circle cx="8" cy="8" r="6.25"/><path class="gi" d="M8 1.75a6.25 6.25 0 0 1 6.25 6.25"/>' : s === 'vieja' ? '<circle cx="8" cy="8" r="6.25"/><path d="M8 4.8v3.6l2.2 1.3"/>' : '<circle cx="8" cy="8" r="6.25"/>'}</svg>`;
const chapa = (p, px = 26) => { const m = p && camino(p); if (!m) return `<i class="chapa" style="width:${px}px;height:${px}px">${esc((p ? p.nombre : 'R').slice(0, 1).toUpperCase())}</i>`; const k = look(m); return `<i class="chapa" style="width:${px}px;height:${px}px;background:${k.fondo};color:${k.tinta}">${simbolo(k, k.acento, px * .66) || esc(k.nombre[0])}</i>`; };

function pintar() {
  if (V.p && !S.proyectos[V.p]) V.p = null; if (!V.p) { const q = lista('proyectos')[0]; V.p = q ? q.id : null; } const p = proy(), P = lista('proyectos'); L.poner('p', V.p); L.poner('e', V.e); const linea = V.vista === 'linea' && p, inicio = !p && ['mapa', 'linea'].includes(V.vista) || V.vista === 'nuevo', n = p ? paraVos(p).length : 0;
  $('#proy').innerHTML = p ? `<label class="cual">${chapa(p)}<span><b>${esc(p.nombre)}</b><small>${p.ejemplo ? 'Ejemplo' : `${EST.filter(e => estado(p, e.id) === 'lista').length} de ${EST.length} aprobadas`}</small></span>${ic('abajo', 'r', 14)}<select id="cual" aria-label="Proyecto">${P.map(x => `<option value="${x.id}" ${x === p ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}<option value="+">Nuevo proyecto</option></select></label>` : '';
  $('#ruta').innerHTML = p ? `<a class="it" href="#mapa" ${V.vista === 'mapa' ? 'aria-current="page"' : ''}>${ic('casa')}Mapa${n ? `<em>${n}</em>` : ''}</a>${FASES.map(([f, a, z]) => `<p>${f}<small>${EST.slice(a, z).filter(e => estado(p, e.id) === 'lista').length} de ${z - a}</small></p><ol>${EST.slice(a, z).map(e => { const s = estAhora(p, e.id), aca = linea && V.e === e.id; return `<li data-st="${e.id}"><a class="it" href="#e-${e.id}" ${aca ? 'aria-current="step"' : ''} aria-label="${e.n}, ${NEST[s]}">${ic(e.id)}<span>${e.n}</span>${luzE(s)}</a></li>`; }).join('')}</ol>`).join('')}` : '';
  $('#nav').innerHTML = NAV.map(([k, x]) => `<a class="it" href="#${k}" ${V.vista === k ? 'aria-current="page"' : ''}>${ic(k)}${x}</a>`).join('');
  document.body.dataset.v = inicio ? 'inicio' : V.vista; document.body.classList.remove('abierto'); $('#velo').hidden = true;
  const M = { mapa: () => vMapa(p), linea: () => vLinea(p), radar: vRadar, embudos: vEmbudos, metodo: vMetodo, clases: vClases, conexiones: () => SITIO ? vConexiones() : '', cuenta: () => SITIO ? vCuenta() : '' };
  $('#hoja').className = 'v-' + (inicio ? 'inicio' : V.vista) + (linea ? ' e-' + V.e : ''); $('#hoja').innerHTML = inicio ? bienvenida() : (M[V.vista] || M.mapa)(); $('#tope').innerHTML = tope(p, inicio, linea); const I = linea && !inicio ? vInsp(p) : ''; $('#inspC').innerHTML = I; document.body.classList.toggle('con', !!I); pintarMando(p, inicio, linea); pintarNube(); luego();
}
/* solo lo que cambia mientras trabajan: ni un salto de pantalla */
function pintarVivo() {
  const p = proy(); if (!p) return; for (const l of $$('#ruta [data-st]')) { const s = estAhora(p, l.dataset.st), g = $('.luz', l); if (!g.classList.contains('s-' + s)) g.outerHTML = luzE(s); }
  if (V.vista === 'mapa') vivoMapa(p); if (V.vista === 'linea' && VIVO[V.e] && VIVO_P === p.id) { if (!$('.obra')) pintar(); else pintarObra(); }
}
const TIT = { radar: 'Radar', embudos: 'Embudos', metodo: 'Mi método', clases: 'Clases', conexiones: 'Conexiones', cuenta: 'Cuenta' };
const corto = t => { const s = (Date.now() - t) / 1000; return s < 60 ? 'recién' : s < 3600 ? `hace ${Math.floor(s / 60)} min` : s < 86400 ? `hace ${Math.floor(s / 3600)} h` : fecha(t); };
function tope(p, inicio, linea) {
  const men = `<button class="b so cu men" data-a="menu" aria-label="Abrir el menú">${ic('menu')}</button>`, bus = p ? `<button class="b so busca" data-a="paleta">${ic('buscar')}<span>Buscar o pedir</span><kbd>${/Mac|iP/.test(navigator.platform) ? '⌘' : 'Ctrl '}K</kbd></button>` : '';
  if (inicio) return men + `<div class="ti"><h1>Proyecto nuevo</h1></div>` + (p ? `<div class="ac"><button class="b" data-a="volverP">Volver a ${esc(p.nombre)}</button></div>` : '');
  if (!linea) return `${men}<div class="ti"><h1>${esc(V.vista === 'mapa' ? p.nombre : TIT[V.vista] || p.nombre)}</h1>${V.vista === 'mapa' && p.ejemplo ? '<span class="est">Ejemplo con datos inventados</span>' : ''}</div><div class="ac">${bus}${V.vista === 'mapa' ? `<button class="b" data-a="nuevo">${ic('mas')}<span>Proyecto</span></button>` : ''}</div>`;
  const e = ESTA(V.e), x = p.e[e.id] || {}, s = estAhora(p, e.id), i = IX[e.id];
  return `${men}<div class="ti"><a href="#mapa">${esc(p.nombre)}</a><i>/</i><h1>${e.n}</h1><span class="est e-${s}">${luzE(s)}${NEST[s][0].toUpperCase() + NEST[s].slice(1)}</span></div><div class="ac">${bus}${x.h && x.h.length && !SOLA(e) ? `<details class="pop"><summary class="b so">${ic('atras')}<span>Versiones</span></summary><div><h2>Versiones anteriores</h2><ul class="vers">${x.h.map((h, j) => `<li><button data-a="version" data-i="${j}"><b>${corto(h.t)}</b><small>${h.rv && h.rv.nota != null ? `Nota ${h.rv.nota}` : 'Sin revisar'}</small></button></li>`).join('')}</ul></div></details>` : ''}${x.d && !SOLA(e) ? `<button class="b" data-a="rehacer">${ic('rehacer')}<span>Rehacer</span></button>` : ''}<span class="pasa"><a class="b cu" ${i ? `href="#e-${EST[i - 1].id}"` : ''} aria-label="Estación anterior">${ic('izq')}</a><a class="b cu" ${EST[i + 1] ? `href="#e-${EST[i + 1].id}"` : ''} aria-label="Estación siguiente">${ic('izq')}</a></span></div>`;
}

/* ---------- panel de la derecha: cuánto confiar en esto ---------- */
const NV = [['no', 'x', 'No cumple'], ['du', 'menos', 'A medias'], ['ok', 'check', 'Cumple']], tonoN = n => n >= 85 ? 'ok' : n >= 65 ? 'du' : 'no';
const dial = (n, px = 44) => `<svg class="dial ${tonoN(n)}" viewBox="0 0 44 44" width="${px}" height="${px}" role="img" aria-label="Nota ${n} de 100"><circle cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" pathLength="100" stroke-dasharray="${n} 100" class="av"/><text x="22" y="22">${n}</text></svg>`;
function vInsp(p) {
  const e = ESTA(V.e), x = p.e[e.id] || {}, rv = x.rv, inv = (x.inv || []).filter(y => y.hechos.length), fu = x.fu || []; if (VIVO[e.id] && VIVO_P === p.id) return `<section><h2>Qué va a mirar el revisor</h2><ul class="crs">${(e.crit || []).map(([a, b]) => `<li>${ic('circulo')}<div><b>${a}</b><p>${b}</p></div></li>`).join('')}</ul></section>`;
  const rev = rv ? `<section class="rev"><header>${rv.nota != null ? dial(rv.nota) : `<span class="dial0">${ic('nota', 'r', 20)}</span>`}<div><h2>${rv.nota == null ? 'Borrador sin revisar' : rv.nota >= 85 ? 'Pasó la revisión' : 'Pasó con observaciones'}</h2><p>${rv.nota == null ? 'Lo escribió de una. Pedí una versión a fondo si te sirve la idea.' : rv.de != null && rv.nota > rv.de ? `Arrancó en ${rv.de} y corrigió ${pl(rv.arr.length, 'punto')} antes de mostrártelo.` : 'Lo leyó un agente que no lo escribió.'}</p></div></header>
    ${rv.p.length ? `<ul class="crs mal">${rv.p.map(y => `<li class="du">${ic('ojo')}<div><p>${esc(y)}</p></div></li>`).join('')}</ul>` : ''}<ul class="crs">${rv.cr.map(c => `<li class="${NV[c.v][0]}">${ic(NV[c.v][1])}<div><b>${esc(c.n)}</b>${c.v < 2 && c.por ? `<p>${esc(c.por)}</p>` : ''}</div></li>`).join('')}</ul>
    ${rv.p.length || rv.cr.some(c => c.v < 2) ? `<button class="b an" data-a="arreglar">${ic('ia')}Que corrija lo que falta</button>` : ''}${rv.arr.length ? `<details><summary>Lo que corrigió solo${ic('abajo', 'r', 14)}</summary><ul class="pts">${rv.arr.map(y => `<li>${esc(y)}</li>`).join('')}</ul></details>` : ''}</section>` : '';
  const ev = inv.length ? `<section><h2>De dónde salió</h2>${inv.map(y => `<details><summary>${esc(y.n)}<small>${y.hechos.filter(h => h.ok).length} de ${y.hechos.length} con fuente</small>${ic('abajo', 'r', 14)}</summary><ul class="evi">${y.hechos.map(h => `<li>${h.tx ? `<q>${esc(h.t)}</q>` : `<p>${esc(h.t)}</p>`}${h.ok ? `<a href="${esc(h.u)}" target="_blank" rel="noopener noreferrer">${esc(dominio(h.u))}</a>` : '<small>Sin confirmar</small>'}</li>`).join('')}</ul></details>`).join('')}</section>` : fu.length ? `<section><h2>Páginas que consultó</h2><ul class="evi">${fu.slice(0, 12).map(f => `<li><a href="${esc(f.u)}" target="_blank" rel="noopener noreferrer">${esc(f.t || dominio(f.u))}</a></li>`).join('')}</ul></section>` : '';
  const us = e.usa.length || despuesDe(e.id).length ? `<section><h2>Conectado con</h2><p class="lz">${e.usa.length ? `Usa ${e.usa.map(k => `<a href="#e-${k}">${ESTA(k).n}</a>`).join(', ')}. ` : ''}${EST.filter(y => y.usa.includes(e.id)).length ? `Alimenta ${EST.filter(y => y.usa.includes(e.id)).map(y => `<a href="#e-${y.id}">${y.n}</a>`).join(', ')}.` : ''}</p></section>` : '';
  return `${rev}${ev}<section><h2>Qué mirar acá</h2><ul class="pts">${e.guia.map(g => `<li>${esc(g)}</li>`).join('')}</ul></section>${us}`;
}
/* pedirle un cambio al agente y aprobar */
function pintarMando(p, inicio, linea) {
  const m = $('#mando'); if (!linea || inicio) { m.innerHTML = ''; return; } const e = ESTA(V.e), x = p.e[e.id], hay = x && x.d || e.id === 'resultados' && x && x.tabla, sig = EST[IX[e.id] + 1]; if (VIVO[e.id] && VIVO_P === p.id || (!hay && e.id !== 'partida')) { m.innerHTML = ''; return; }
  const cambio = !SOLA(e) && x.d ? `<form data-f="cambio"><textarea id="cambio" name="t" rows="2" aria-label="Pedir un cambio" placeholder="Pedile un cambio al agente de ${e.n}"></textarea><button class="b cu" aria-label="Rehacer con este cambio">${ic('mandar')}</button></form>` : '', lib = e.id === 'partida' || x && x.ok;
  m.innerHTML = `${cambio}<button class="b p an" data-a="sigue">${!sig ? 'Armar la próxima ronda' : lib ? `Seguir a ${sig.n}` : `<span>Aprobar</span><span class="lar"> y seguir a ${sig.n}</span>`}${ic('der')}</button>`;
}
function ir(v, e) { V.vista = v; if (e) V.e = e; const h = '#' + (v === 'linea' && V.p ? 'e-' + V.e : v); if (location.hash !== h) history.replaceState(null, '', h); pintar(); scrollTo(0, 0); }
/* del mapa a la estación, la tarjeta se abre y se vuelve pantalla. Al volver, se guarda en su lugar */
const nodoDe = id => V.vista === 'mapa' && $('#n-' + id);
function cruzar(f) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden) return f(); const de = V.vista === 'mapa' ? location.hash.slice(3) : V.e, a = nodoDe(de); if (a) a.style.viewTransitionName = 'est';
  const t = document.startViewTransition(() => { f(); const b = nodoDe(de) || V.vista === 'linea' && a && $('#hoja'); if (b) { b.style.viewTransitionName = 'est'; t.finished.finally(() => b.style.viewTransitionName = ''); } }); t.ready.catch(() => 0); t.updateCallbackDone.catch(() => 0);
}
function leerHash() { const h = location.hash.slice(1).split('?')[0]; if (h.startsWith('e-') && ESTA(h.slice(2))) { V.vista = 'linea'; V.e = h.slice(2); } else if (h === 'linea') V.vista = 'linea'; else if (h === 'resumen') V.vista = 'mapa'; else if (VISTAS.includes(h)) V.vista = h; }

/* ---------- mientras trabaja un agente ---------- */
function vObra(p, e) { return `<section class="obra"><header>${luzE('va')}<div><h2 id="obraM"></h2><p><span id="obraF"></span>, <span id="obraS"></span></p></div><button class="b" data-a="frenar">${ic('frenar', 'r', 14)}Frenar</button></header><ol class="obra-p">${[...(e.pistas ? [['investiga', 'Investiga']] : []), ['escribe', 'Escribe'], ...(e.crit ? [['revisa', 'Lo revisan'], ['corrige', 'Corrige']] : [])].map(([k, n]) => `<li data-k="${k}">${n}</li>`).join('')}</ol><div class="obra-c"><div class="obra-v" id="obraV" aria-hidden="true"></div><ul class="obra-l" id="obraL"></ul></div></section>`; }
let obT = ''; function pintarObra() {
  const o = $('.obra'), v = VIVO[V.e]; if (!o || !v) return; $('#obraM').textContent = v.m || ''; $('#obraF').textContent = FAS[v.f] || ''; $('#obraS').textContent = Math.round((Date.now() - v.t0) / 1000) + ' s'; const K = $$('.obra-p li', o), i = K.findIndex(l => l.dataset.k === v.f); K.forEach((l, j) => l.className = j < i ? 'he' : j === i ? 'aca' : '');
  $('#obraL').innerHTML = (v.f === 'corrige' && v.l ? v.l.map(t => `<li class="du">${ic('lapiz')}${esc(t)}</li>`) : v.L.slice(1, 7).map(t => `<li>${ic('check')}${esc(t)}</li>`)).join('');
  const T1 = [...(v.tx || '').matchAll(/"((?:[^"\\]|\\.){14,})"(?=\s*[,}\]])/g)].map(m => m[1].replace(/\\n/g, ' ').replace(/\\"/g, '"')).filter(t => !/^(https?:|M\s?-?\d|m\s?-?\d)/.test(t)).slice(-6), h = T1.map(t => `<p>${esc(t.slice(0, 220))}</p>`).join('') || '<span></span><span></span><span></span><span></span>'; if (h !== obT || !$('#obraV').innerHTML) { obT = h; $('#obraV').innerHTML = h; }
}
