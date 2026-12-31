// Generado por armar.js a partir de js/buscar.js. No editar a mano.
/* Busca en el método los pedazos que hablan de lo que se pregunta (BM25). El servidor usa este mismo archivo. */
const VACIAS = new Set('para como pero esta este esto esos esas unos unas desde hasta entre sobre todo toda todos todas cual cuando donde quien porque mas muy hay son ser the and que con los las del una por sus'.split(' '));
const palabras = t => (String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]{3,}/g) || []).filter(w => !VACIAS.has(w)).map(w => w.length > 5 ? w.replace(/(ciones|cion|mente|ando|iendo|ados|adas|ado|ada|es|as|os|s)$/, '') : w.replace(/s$/, ''));
function trozos(docs) { const R = []; for (const d of docs) { let a = ''; const saca = () => { if (a.trim()) R.push({ id: d.id, titulo: d.titulo, t: a.trim() }); a = ''; }; for (const p of String(d.texto || '').split(/\n{2,}|(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚ¿¡])/)) { for (let i = 0; i < p.length; i += 900) { const x = p.slice(i, i + 900); if (a.length + x.length > 900) saca(); a += (a ? '\n' : '') + x; } } saca(); } return R; }
function buscarMetodo(docs, q, max = 6000) {
  const Tz = trozos(docs), Q = [...new Set(palabras(q))]; if (!Tz.length || !Q.length) return []; const D = Tz.map(x => { const w = palabras(x.titulo + ' ' + x.t), m = {}; for (const y of w) m[y] = (m[y] || 0) + 1; return { m, n: w.length }; }), av = D.reduce((a, d) => a + d.n, 0) / D.length || 1;
  const idf = Object.fromEntries(Q.map(w => { const n = D.filter(d => d.m[w]).length; return [w, Math.log(1 + (D.length - n + .5) / (n + .5))]; }));
  const R = Tz.map((x, i) => ({ ...x, i, p: Q.reduce((a, w) => { const f = D[i].m[w] || 0; return a + idf[w] * f * 2.2 / (f + 1.2 * (.25 + .75 * D[i].n / av)); }, 0) })).filter(x => x.p > 0).sort((a, b) => b.p - a.p);
  const S2 = []; let n = 0; for (const x of R) { if (n + x.t.length > max) break; S2.push(x); n += x.t.length; } return S2;
}

export default buscarMetodo;
