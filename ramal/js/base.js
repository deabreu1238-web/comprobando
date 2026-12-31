/* Base: utilidades, guardado (nube y navegador) e inteligencia. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fecha = t => new Date(t).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });

/* ---------- avisos y ventanas ---------- */
let avT; function aviso(t, accion) { const e = $('#aviso'); e.textContent = ''; const s = document.createElement('span'); s.textContent = t; e.append(s); if (accion) { const b = document.createElement('button'); b.textContent = accion[0]; b.onclick = () => { e.hidden = true; accion[1](); }; e.append(b); } e.hidden = false; clearTimeout(avT); avT = setTimeout(() => e.hidden = true, accion ? 9000 : 4500); }
function ventana(html, listo) {
  const d = $('#ventana'); d.innerHTML = `<form method="dialog">${html}</form>`; d.showModal();
  const f = $('form', d); f.onsubmit = async e => { e.preventDefault(); const v = e.submitter && e.submitter.value; if (v === 'no') return d.close(); try { if (await listo(Object.fromEntries(new FormData(f)), f) === false) return; d.close(); } catch (x) { aviso(x.message); } };
}
const pie = (si, peligro) => `<div class="fila fin"><button class="b" value="no" formnovalidate>Cancelar</button><button class="b ${peligro ? 'mal' : 'p'}" value="si">${si}</button></div>`;
async function copiar(t, m = 'Copiado.') { try { await navigator.clipboard.writeText(t); aviso(m); } catch { ventana(`<h2>Copialo desde acá</h2><textarea rows="12" readonly>${esc(t)}</textarea><div class="fila fin"><button class="b p" value="no">Cerrar</button></div>`, () => {}); const a = $('#ventana textarea'); a.focus(); a.select(); } }
let bajadas; async function bajar(nombre, data) {
  bajadas ||= window.claude ? claude.use('downloads').catch(() => null) : Promise.resolve(null);
  const d = await bajadas, b = data instanceof Blob ? data : new Blob([data], { type: 'text/plain;charset=utf-8' });
  if (!d) return aviso('Este navegador no deja bajar archivos desde acá.');
  try { await d.save({ filename: nombre, data: b }); } catch (e) { if (e && e.code !== 'cancelled' && e.code !== 'declined') aviso('No se pudo bajar el archivo. Probá de nuevo.'); }
}

/* ---------- guardado: un documento por cosa, copia en el navegador y en la cuenta ---------- */
const COL = ['proyectos', 'metodo', 'radar', 'embudos', 'clases', 'charlas'], S = Object.fromEntries(COL.map(c => [c, {}]));
const L = { leer(k, d) { try { return JSON.parse(localStorage.getItem('ramal-' + k)) ?? d; } catch { return d; } }, poner(k, v) { try { localStorage.setItem('ramal-' + k, JSON.stringify(v)); return true; } catch { return false; } } };
const sucio = new Set(L.leer('sucio', [])), subiendo = new Set(), N = { db: null, st: 'local', oyo: {} };
for (const c of COL) S[c] = L.leer(c, {}) || {};
const lista = c => Object.values(S[c]).sort((a, b) => (b.upd || 0) - (a.upd || 0));
const local = c => { L.poner(c, S[c]); L.poner('sucio', [...sucio]); };
function guardar(c, d) { d.id ||= uid(); d.upd = Date.now(); d.rev = uid(); S[c][d.id] = d; sucio.add(c + '/' + d.id); local(c); pintarNube(); clearTimeout(guardar.t); guardar.t = setTimeout(subir, 900); return d; }
function borrar(c, id) { delete S[c][id]; sucio.add(c + '/' + id); local(c); subir(); }
async function subir() {
  if (!N.db || subir.vivo) { subir.otra = true; return; } subir.vivo = true; let mal = 0;
  for (const k of [...sucio]) {
    const [c, id] = k.split('/'), d = S[c][id], r = d && d.rev;
    try { const doc = N.db.doc(k); if (d) await doc.set(copia(d)); else await doc.delete(); if (!S[c][id] || S[c][id].rev === r) sucio.delete(k); } catch (e) { mal++; N.err = e && e.code; if (e && e.code === 'conflicto') { sucio.delete(k); aviso('Eso se cambió en otra compu. Traje la última versión.'); } }
  }
  subir.vivo = false; L.poner('sucio', [...sucio]); N.st = mal ? 'mal' : 'ok'; pintarNube();
  if (mal) setTimeout(subir, 20000); else if (subir.otra) { subir.otra = false; if (sucio.size) subir(); }
}
async function nube(alCambiar) {
  if (!window.claude) return pintarNube(); let db; try { db = await claude.use('db'); } catch { db = null; } if (!db) return pintarNube();
  N.db = db; N.st = 'lee'; pintarNube();
  for (const c of COL) db.collection(c).onSnapshot(s => {
    if (s.metadata && s.metadata.fromCache) return; const viejo = JSON.stringify(Object.values(S[c]).map(x => x.rev).sort()), n = {};
    for (const d of s.docs) n[d.id] = copia(d.data());
    for (const k of sucio) { const [cc, id] = k.split('/'); if (cc === c) { if (S[c][id]) n[id] = S[c][id]; else delete n[id]; } }
    S[c] = n; L.poner(c, n); N.oyo[c] = 1; if (Object.keys(N.oyo).length === COL.length && N.st === 'lee') { N.st = 'ok'; subir(); } pintarNube();
    if (viejo !== JSON.stringify(Object.values(n).map(x => x.rev).sort())) alCambiar(c);
  }, () => { N.st = 'mal'; pintarNube(); });
}
function pintarNube() { const e = $('#nube'); if (e) e.className = 'n-' + (N.st === 'mal' ? 'mal' : sucio.size || N.st === 'lee' ? 'va' : 'ok'), e.textContent = !N.db ? 'Guardado en este navegador' : N.st === 'mal' ? (N.err === 'sin_plan' ? 'Acceso vencido: los cambios no se guardan en tu cuenta' : 'Sin conexión, queda guardado acá') : sucio.size || N.st === 'lee' ? 'Guardando' : 'Guardado en tu cuenta'; }

/* ---------- inteligencia ---------- */
let mod; const cerebro = () => mod ||= (window.claude ? claude.use('sample') : Promise.resolve(null)).then(s => s || (mod = null), () => (mod = null));
const QUE = { cancelled: 'Frenado.', rate_limited: 'Se llegó al límite de uso por ahora. Esperá unos minutos y probá de nuevo.', refused: 'La IA no quiso responder eso. Probá planteándolo de otra forma.', not_granted: 'Falta tu permiso para usar la IA. Tocá de nuevo y aceptalo.', prompt_too_large: 'Es demasiado texto junto. Probá con menos.', invalid_json: 'La respuesta llegó incompleta. Probá de nuevo.', sampling_disabled: 'La IA no está disponible en este momento.', image_invalid: 'Esa imagen no se puede leer. Probá con otra en JPG o PNG.' };
const queFue = e => (e && e.msg) || QUE[e && e.code] || (e && e.propio && e.message) || 'Se cortó la conexión con la IA. Probá de nuevo.';
async function pedir(p, o = {}) { const s = await cerebro(); if (!s) throw falla('La IA no está disponible acá. Abrí Ramal con tu cuenta.'); const r = await s(p, { modelTier: 'complex', cache: false, ...o }); return typeof r === 'string' ? { text: r, sources: [] } : r; }
let trabajo = null; // un solo trabajo a la vez
async function trabajar(que, f, st) {
  if (trabajo) { aviso('Ya hay un agente trabajando. Esperá a que termine o frenalo.'); return; }
  const ctl = new AbortController(), t0 = Date.now(); trabajo = { que, ctl, paso: '', st, t0 };
  const e = $('#trabajo'), ver = () => { $('#trabajoT').textContent = trabajo.que; $('#trabajoP').textContent = (trabajo.paso ? trabajo.paso + ', ' : '') + Math.round((Date.now() - t0) / 1000) + ' s'; }; e.hidden = false; ver(); const iv = setInterval(ver, 1000);
  try { return await f({ signal: ctl.signal, paso: (t, tx) => { trabajo.paso = t; trabajo.tx = tx || ''; ver(); if (window.pintarObra) pintarObra(); }, titulo: (t, st) => { trabajo.que = t; trabajo.st = st; trabajo.tx = ''; ver(); } }); } catch (x) { aviso(ctl.signal.aborted ? 'Frenado.' : queFue(x)); } finally { clearInterval(iv); e.hidden = true; trabajo = null; if (window.finObra) finObra(); }
}

const edit = (r, v, f, tag = 'p') => `<${tag} class="ed" contenteditable="plaintext-only" spellcheck="true" data-r="${r}" data-k="${f.k}" aria-label="${esc(f.l || 'Texto')}" data-vacio="${esc(f.l || 'Texto')}">${esc(v ?? '')}</${tag}>`;
function ver(f, v, r) {
  if (f.k === 't') return edit(r, v, f); if (f.k === 'n') return edit(r, v == null ? '' : v.toLocaleString('es-AR'), f, 'span');
  if (f.k === 'e') return `<span class="est ${f.tono ? f.tono[v] || '' : ''}">${esc((f.t && f.t[v]) || v)}</span>`;
  if (f.k === 'u') return v ? `<a href="${esc(v)}" target="_blank" rel="noopener noreferrer">${esc(dominio(v))}</a>` : '';
  if (f.k === 'l') { if (!v.length) return '<p class="g">Nada por ahora.</p>'; if (f.de.k !== 'o') return `<ul class="li">${v.map((x, i) => `<li>${ver(f.de, x, r + '.' + i)}<button class="x" data-quitar="${r}.${i}" aria-label="Quitar">${ic('x', 'r', 14)}</button></li>`).join('')}</ul>`;
    return `<div class="${f.v2 || 'filas'}">${v.map((x, i) => fichaO(f.de, x, r + '.' + i, f)).join('')}</div>`; }
  return campos(f, v, r);
}
const campos = (f, v, r, sin) => Object.entries(f.c).filter(([k, x]) => k !== sin && !x.no && !(v[k] === '' || v[k] == null || (x.k === 'l' && !v[k].length))).map(([k, x]) => `<div class="ca ${x.ancho ? 'an' : ''}">${x.l ? `<b class="et">${esc(x.l)}</b>` : ''}${ver(x, v[k], (r ? r + '.' : '') + k)}</div>`).join('');
function fichaO(f, v, r, l) { const [k0] = Object.keys(f.c); return `<article class="fi"><header>${edit(r + '.' + k0, v[k0], f.c[k0], 'h4')}${l.accion ? l.accion(v, Number(r.split('.').pop())) : ''}<button class="x" data-quitar="${r}" aria-label="Quitar">${ic('x', 'r', 14)}</button></header><div class="cs">${campos(f, v, r, k0)}</div>${l.extra ? l.extra(v) : ''}</article>`; }
