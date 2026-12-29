/* Biblioteca: qué tipo de anuncio rinde en cada rubro, juntando a todos los clientes de la agencia.
   Cada anuncio se compara contra el promedio de su propio cliente, así no pesa quién vende caro o barato. */
const RUB = ['Indumentaria', 'Belleza y cuidado', 'Salud y suplementos', 'Hogar y deco', 'Tecnología', 'Mascotas', 'Bebés y niños', 'Alimentos y bebidas', 'Gastronomía', 'Deportes', 'Educación y cursos', 'Servicios profesionales', 'Inmobiliaria', 'Autos y motos', 'Otro'];
const DIM = { tipo: 'Tipo de gancho', mueve: 'Qué mueve', formato: 'Formato' }, cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
let libR = null; // rubro elegido; null = el del cliente abierto
/* anuncios medidos de un cliente, con lo que se esperaba de cada uno según su propio promedio */
function libRows(c) {
  if (c.libOff) return []; const G = {}, out = []; for (const x of c.log || []) { if (!x.h || !x.h.length) continue; const m = sumS(x.h); if (m.s > 0) (G[(x.kind || '') + '|' + (x.cur || '')] ||= []).push({ x, m }); }
  for (const L of Object.values(G)) { const s = L.reduce((t, o) => t + o.m.s, 0), r = L.reduce((t, o) => t + o.m.r, 0); if (L.length < 2 || r < 5) continue;
    for (const { x, m } of L) { const p = projects.find(p => p.id === x.p), cl = p && p.clips.find(k => k.id === x.g), a = (c.angs || []).find(a => a.id === x.ang), t = str(x.t || cl && cl.tipo, 40).toLowerCase(); out.push({ c, x, r: m.r, e: m.s * r / s, tipo: x.f === 'placa' ? '' : cap1(t), mueve: a && MV[a.m] ? MV[a.m][0] : '', formato: FORM[x.f] || '' }); } }
  return out;
}
/* junta por característica. Es una comparación entre anuncios que ya corrieron, no un experimento */
function patterns(R) {
  const out = []; for (const d in DIM) { const M = {}; for (const o of R) if (o[d]) { const k = M[o[d]] ||= { d, v: o[d], r: 0, e: 0, n: 0, C: new Set() }; k.r += o.r; k.e += o.e; k.n++; k.C.add(o.c.id); }
    for (const k of Object.values(M)) { if (k.C.size === R.reduce((s, o) => s.add(o.c.id), new Set()).size && k.n === R.length) continue; k.lift = k.r / k.e; k.p = k.lift >= 1 ? 1 - pois(k.r - 1, k.e) : pois(k.r, k.e); k.s = k.p < .1 && k.C.size > 1 && k.n > 3 ? 2 : k.p < .1 ? 1 : 0; out.push(k); } }
  return out.sort((a, b) => b.s - a.s || b.lift - a.lift);
}
const rubOf = c => c.rubro || '', libClients = r => clients.filter(c => !c.libOff && (r === '*' || rubOf(c) === r));
const pctL = l => l >= 1 ? `${Math.round((l - 1) * 100)}% más resultados` : `${Math.round((1 - l) * 100)}% menos resultados`;
/* ganchos que rindieron claramente mejor que el resto de su cuenta */
function winHooks(c) { const M = {}; for (const o of libRows(c)) if (o.x.say) { const k = M[o.x.p + '|' + o.x.g] ||= { k: o.x.p + '|' + o.x.g, c, r: 0, e: 0, n: o.x.n, say: o.x.say, tipo: o.tipo }; k.r += o.r; k.e += o.e; } return Object.values(M).filter(k => k.r >= 5 && k.r / k.e >= 1.2 && 1 - pois(k.r - 1, k.e) < .1).sort((a, b) => b.r / b.e - a.r / a.e); }
const fxOf = c => winHooks(c).map(w => ({ ...w, fx: (c.fx || {})[w.k] })).filter(w => w.fx);

/* lo que reciben los agentes: solo patrones de OTROS clientes, sin nombres, frases ni números */
function libText() {
  const O = clients.filter(c => c !== client && !c.libOff), same = O.filter(c => client.rubro && c.rubro === client.rubro), use_ = r => { const P = patterns(r.flatMap(libRows)).filter(k => k.s); return { P, F: r.flatMap(fxOf).slice(0, 6) }; };
  let own = true, X = use_(same); if (!X.P.length && !X.F.length) { own = false; X = use_(O); } const up = X.P.filter(k => k.lift > 1).slice(0, 5), dn = X.P.filter(k => k.lift < 1).slice(0, 3), fx = project.fx;
  if (!up.length && !dn.length && !X.F.length && !fx) return ''; const f = k => `${DIM[k.d].toLowerCase()} "${k.v}"${k.s > 1 ? '' : ' (indicio)'}`;
  return `\n\nEXPERIENCIA DE LA AGENCIA EN ${own ? 'ESTE RUBRO' : 'OTROS RUBROS'} (son otras marcas: sirve para elegir la estructura; lo que ya se midió en esta marca pesa más)${up.length ? '\n- Rindió mejor: ' + up.map(f).join('; ') : ''}${dn.length ? '\n- Rindió peor: ' + dn.map(f).join('; ') : ''}${X.F.length ? '\n- Fórmulas de gancho que ganaron: ' + X.F.map(w => `"${w.fx.f}"`).join('; ') : ''}${fx ? `\n- El editor pidió usar esta fórmula en al menos dos ganchos, con datos reales de esta marca: "${fx}"` : ''}`;
}

function paintBib() {
  const e = $('#bib'), r = libR ?? (rubOf(client) || '*'), C = libClients(r), R = C.flatMap(libRows), P = patterns(R), used = new Set(R.map(o => o.c.id)).size, W = C.flatMap(winHooks), F = C.flatMap(fxOf), miss = W.length - F.length, noR = clients.filter(c => !c.rubro && !c.libOff), RR = [...new Set(clients.map(rubOf).filter(Boolean))].sort();
  const row = k => `<li class="${!k.s ? 'eq' : k.lift >= 1 ? 'up' : 'dn'}"><b>${esc(k.v)}</b><span>${k.s ? pctL(k.lift) + ' con la misma plata' : 'Sin diferencia clara'}</span><small>${pl(k.n, 'anuncio')} de ${pl(k.C.size, 'cliente')}. ${k.s > 1 ? 'Se repite en varias marcas.' : k.s ? 'Indicio: ' + (k.C.size < 2 ? 'todavía es de una sola marca.' : 'faltan anuncios para confiar.') : 'Lo que se ve puede ser casualidad.'}</small></li>`;
  e.innerHTML = `<div class="exh"><div><h2>Qué funciona ${r === '*' ? 'en tus clientes' : 'en ' + esc(r)}</h2><p class="hint">${R.length ? `${pl(R.length, 'anuncio medido', 'anuncios medidos')} de ${pl(used, 'cliente')}. Cada uno se compara contra el promedio de su propia cuenta. Los agentes ya usan esto al armar anuncios de otra marca, sin nombres, frases ni números.` : 'Cada anuncio que medís acá enseña algo para el próximo cliente.'}</p></div><label class="libs">Rubro<select id="libR"><option value="*">Todos</option>${RR.map(x => `<option${x === r ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label></div>
  ${R.length ? `<div class="libg">${Object.entries(DIM).map(([d, n]) => { const L = P.filter(k => k.d === d); return `<section><h3>${n}</h3>${L.length ? `<ol>${L.slice().sort((a, b) => b.lift - a.lift).map(row).join('')}</ol>` : '<p class="hint">Todos los anuncios medidos son iguales en esto: no hay con qué comparar.</p>'}</section>`; }).join('')}</div>` : `<div class="none"><b>Todavía no hay resultados ${r === '*' ? '' : 'de este rubro '}para comparar</b><span>Hace falta un cliente con dos anuncios o más y al menos 5 resultados. Pegá la tabla de Meta en Resultados.</span><button class="btn pri" data-b="res" type="button">Cargar resultados</button></div>`}
  ${W.length ? `<section class="libf"><header><div><h2>Fórmulas que ganaron</h2><p class="hint">El esqueleto del gancho, sin la marca, para volver a usarlo con otra.</p></div>${miss ? `<button class="btn pri" data-b="fx" type="button">Sacar ${pl(miss, 'fórmula')}</button>` : ''}</header>${F.map((w, i) => `<article><q>${esc(w.fx.f)}</q><p>${esc(w.fx.w)}</p><footer><small>${esc(rubOf(w.c) || 'Sin rubro')}${w.tipo ? ', ' + esc(w.tipo.toLowerCase()) : ''}. ${pctL(w.r / w.e)} que el promedio de su cuenta.</small><button class="btn sm" data-u="${i}" type="button">${project.fx === w.fx.f ? 'Dejar de usar' : 'Usar en ' + esc(client.name)}</button></footer></article>`).join('')}</section>` : ''}
  ${noR.length ? `<section class="libn"><h2>Falta el rubro</h2><p class="hint">Sin rubro, un cliente solo suma en "Todos".</p>${noR.map(c => `<label><span>${esc(c.name)}</span><select data-rc="${c.id}"><option value="">Elegir…</option>${RUB.map(x => `<option>${x}</option>`).join('')}</select></label>`).join('')}</section>` : ''}`;
  e._f = F;
}
/* la fórmula no puede arrastrar nada de la marca de la que salió */
function cleanFx(t, c) { t = str(t, 200); const w = norm(t), bad = [c.name, c.brief.marca, ...((c.dna || {}).prods || []).map(p => p.n)].map(norm).filter(x => x.length > 3); return !t || /\d/.test(t) || bad.some(b => w.includes(b)) ? '' : t; }
async function runFx() {
  if (blocked()) return; await capsReady; if (!SAMPLE) return toast('Sacar las fórmulas necesita a Claude, y en esta vista no hay acceso.'); const r = libR ?? (rubOf(client) || '*'), L = libClients(r).flatMap(winHooks).filter(w => !(w.c.fx || {})[w.k]).slice(0, 20); if (!L.length) return; job = 'ask';
  try { const d = await solo('Sacando las fórmulas', `Estos ganchos rindieron mejor que el promedio de su cuenta. Sacá el esqueleto de cada uno para reutilizarlo con cualquier otra marca.\n\n${L.map((w, i) => `${i}: "${w.say}"`).join('\n')}\n\n- "formula": la frase con los datos propios reemplazados por huecos entre corchetes, por ejemplo [producto], [problema], [resultado que quiere]. Sin marcas, nombres, lugares ni números.\n- "porque": en una frase, qué hace que alguien se quede mirando. Es tu lectura, no un dato.`, '"formulas":[{"n":0,"formula":"...","porque":"..."}]', { ctx: '', len: 1800 });
    let n = 0; const T = new Set(); for (const x of arr(d.formulas, 20)) { const w = x && L[+x.n], f = w && cleanFx(x.formula, w.c); if (!f) continue; (w.c.fx ||= {})[w.k] = { f, w: cleanFx(x.porque, w.c) }; T.add(w.c); n++; } for (const c of T) await DB.put('clients', c.id, c); touch(); toast(n ? pl(n, 'fórmula lista', 'fórmulas listas') + '.' : 'No salió ninguna fórmula limpia. Probá de nuevo.'); } catch (x) { toast(errText(x)); } jobEnd(); brainCtl = null; paint();
}
$('#bib').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.b === 'res') return go('resultados'); if (b.dataset.b === 'fx') return runFx(); if (b.dataset.u) { const f = $('#bib')._f[b.dataset.u].fx.f; project.fx = project.fx === f ? '' : f; touch(); paintBib(); if (project.fx) toast('Listo: el próximo guion y los próximos anuncios de ' + client.name + ' la usan.'); } };
$('#bib').onchange = async e => { if (e.target.id === 'libR') { libR = e.target.value; return paintBib(); } const c = clients.find(c => c.id === e.target.dataset.rc); if (c) { c.rubro = e.target.value; await DB.put('clients', c.id, c); touch(); paintBib(); } };
