// Generado por armar.js a partir de js/escala.js. No editar a mano.
export default function nucleo(client) {
const project = {}, projects = [], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pl = (n, w, p) => n + ' ' + (n === 1 ? w : (p || w + 's'));
const num = v => { v = String(v || '').replace(/[^\d.,-]/g, ''); const a = v.lastIndexOf(','), b = v.lastIndexOf('.'); if (a >= 0 && b >= 0) v = a > b ? v.replace(/\./g, '').replace(',', '.') : v.replace(/,/g, ''); else if (a >= 0) v = /^-?\d{1,3}(,\d{3})+$/.test(v) ? v.replace(/,/g, '') : v.replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); return parseFloat(v) || 0; };
const DNA0 = { url: '', src: [], res: '', prods: [], dolor: [], deseo: [], obj: [], frases: [], si: [], no: [], comp: [], web: true, at: 0 };
const ECO0 = { mon: 'ARS', tc: '', com: '', imp: '', dev: '', meta: 15, res: 'compra', cierre: '' };
/* completa lo que falta sin reemplazar el objeto: hay tareas largas que lo están usando */
const fill = (o, D) => { for (const k in D) if (o[k] === undefined || o[k] === null) o[k] = Array.isArray(D[k]) ? [] : D[k]; return o; };
const dna = () => fill(client.dna ||= {}, DNA0), eco = () => fill(client.eco ||= {}, ECO0);
const money = (v, m = eco().mon) => (v < 0 ? '−' : '') + (m === 'USD' ? 'US$' : '$') + Math.abs(v).toLocaleString('es-AR', { maximumFractionDigits: Math.abs(v) < 100 ? 2 : 0 });
const has = v => v !== '' && v != null;

/* ---------- números ---------- */
/* lo que queda de una venta antes de pagar publicidad */
function unit(p, e = eco()) {
  if (!p || !(num(p.precio) > 0) || !has(p.costo)) return null; const u = Math.max(1, num(p.uni) || 1), rev = num(p.precio) * u, f = 1 - (num(e.com) + num(e.imp)) / 100, d = clamp(num(e.dev) / 100, 0, .95);
  const be = (1 - d) * (rev * f - num(p.costo) * u) - num(p.envio), tg = be - rev * clamp(num(e.meta) / 100, 0, .95); return { rev, be, tg, roas: be > 0 ? rev / be : null, roasT: tg > 0 ? rev / tg : null };
}
const focus = (P = project) => { const L = dna().prods; return L.find(p => p.id === P.prod) || L.find(p => unit(p)) || L[0] || null; };
/* tope por "resultado" de Meta: si el resultado es una charla, se achica según cuántas terminan en venta */
function limits(kind, P) { const p = focus(P), U = unit(p); if (!U) return { why: 'falta' }; const k = kind || eco().res; let q = 1; if (k === 'charla') { q = num(eco().cierre) / 10; if (!(q > 0)) return { why: 'cierre' }; q = Math.min(1, q); } if (U.be <= 0) return { why: 'pierde', p }; return { be: U.be * q, tg: U.tg * q, rev: U.rev * q, p, kind: k }; }

/* ---------- decisión: ¿el resultado puede ser casualidad? ---------- */
function pois(r, l) { if (r < 0) return 0; if (l <= 0) return 1; if (l > 400) { const z = (r + .5 - l) / Math.sqrt(l), t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - d : d; } let a = Math.exp(-l), s = a; for (let k = 1; k <= r; k++) { a *= l / k; s += a; } return Math.min(1, s); }
const stopAt = (r, be) => { let a = 0, b = 10 + r * 3; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; pois(r, m) < .1 ? b = m : a = m; } return b * be; };
const DEC = { off: ['Apagar', '#ff7d7d'], up: ['Escalar', '#3ee08f'], tired: ['Se gasta', '#ffc45c'], keep: ['Dejar', '#8b9bff'], wait: ['Falta dato', '#a0a6ab'] };
function decide(m, L) {
  if (!L || !(L.be > 0) || !(m.s > 0)) return null; const cost = m.r ? m.s / m.r : Infinity, l = m.s / L.be, lo = pois(m.r, l), hi = 1 - pois(m.r - 1, l), gain = m.r * L.be - m.s, o = { cost, gain, L };
  if (lo < .1) return { ...o, d: 'off', why: m.r ? `Cada resultado sale ${money(cost)} y el tope es ${money(L.be)}. Ya gastó lo suficiente para saber que no es mala suerte.` : `Gastó ${money(m.s)} sin un solo resultado. Con un tope de ${money(L.be)}, si funcionara ya habría traído alguno.` };
  if (hi < .1 && cost <= L.tg) return { ...o, d: 'up', why: `Sale ${money(cost)}, por debajo de tu meta de ${money(L.tg)}, y los datos alcanzan para confiar. Subí el presupuesto de a poco y volvé a mirar.` };
  if (hi < .1) return { ...o, d: 'keep', why: `Deja ganancia, pero menos que la meta: sale ${money(cost)} y la meta es ${L.tg > 0 ? money(L.tg) : 'imposible con este margen'}. No le subas plata todavía.` };
  const s = stopAt(m.r, L.be); return { ...o, d: 'wait', stop: s, why: `Todavía puede ser casualidad${m.r ? `: ${pl(m.r, 'resultado')} a ${money(cost)}` : ''}. Si llega a ${money(s)} de gasto ${m.r ? 'sin sumar otro' : 'sin ningún resultado'}, apagalo.` };
}
/* historial de un anuncio: acepta tablas por día, por período o acumuladas sin contar dos veces */
const KS = 'sricvx', sumS = L => L.reduce((t, x) => { for (const k of KS) t[k] += x[k] || 0; return t; }, { s: 0, r: 0, i: 0, c: 0, v: 0, x: 0 });
function addSnap(H, x) {
  H = H.filter(y => !(y.a === x.a && y.b === x.b)); const over = H.filter(y => y.a <= x.b && y.b >= x.a), ins = over.filter(y => y.a >= x.a && y.b <= x.b), big = over.find(y => y.a <= x.a && y.b >= x.b); if (big && !ins.length) return H; // ya está incluido en uno más largo
  if (over.length && ins.length === over.length) { const t = sumS(ins), last = ins.reduce((m, y) => y.b > m ? y.b : m, ''); if (x.b > last && ins.some(y => y.a === x.a) && x.s >= t.s && x.r >= t.r && x.i >= t.i) { const d = { a: last + '+', b: x.b, f: x.f }; for (const k of KS) d[k] = Math.max(0, x[k] - t[k]); return [...H, d].sort((p, q) => p.b < q.b ? -1 : 1); } }
  return [...H.filter(y => !over.includes(y)), x].sort((p, q) => p.b < q.b ? -1 : 1).slice(-120);
}
function fatigue(H) {
  if (H.length < 2) return null; const tot = sumS(H).i; let n = 0, k = H.length; while (k > 1 && n < tot * .3) n += H[--k].i; const A = sumS(H.slice(0, k)), B = sumS(H.slice(k)), f = H[H.length - 1].f; if (A.i < 1000 || B.i < 1000) return null; const E = [];
  if (A.c && A.i && B.c != null) { const a = A.c / A.i, b = B.c / B.i, p = (A.c + B.c) / (A.i + B.i), z = (a - b) / Math.sqrt(p * (1 - p) * (1 / A.i + 1 / B.i)); if (b < a * .8 && z > 1.96) E.push(`el CTR bajó de ${(a * 100).toFixed(2).replace('.', ',')}% a ${(b * 100).toFixed(2).replace('.', ',')}%`); }
  if (A.r >= 5 && B.s) { const c = A.s / A.r; if ((B.r ? B.s / B.r : Infinity) > c * 1.3 && pois(B.r, B.s / c) < .1) E.push(`el costo pasó de ${money(c)} a ${B.r ? money(B.s / B.r) : 'no traer resultados'}`); }
  return E.length ? 'En el último tramo ' + E.join(' y ') + (f >= 2 ? `, con frecuencia ${f.toFixed(1).replace('.', ',')}` : '') + '.' : null;
}
/* gasto en la moneda de los precios */
const conv = (m, cur) => { const e = eco(); if (!cur || cur === e.mon) return m; const t = num(e.tc); if (!(t > 0) || !['ARS', 'USD'].includes(cur)) return null; const k = cur === 'USD' ? t : 1 / t; return { ...m, s: m.s * k, x: m.x * k }; };
function judge(x) { // x = entrada del registro
  if (!x.h || !x.h.length) return null; const cv = x.h.map(h => conv(h, x.cur)); if (cv.some(h => !h)) return { d: null, why: 'cambio' }; const m = sumS(cv), L = limits(x.kind, projects.find(p => p.id === x.p)); if (L.why) return { d: null, why: L.why, m, cost: m.r ? m.s / m.r : Infinity };
  const D = decide(m, L); if (!D) return null; D.m = m; if (D.d === 'up' || D.d === 'keep') { const f = fatigue(cv); if (f) { D.d = 'tired'; D.why = f + ' Todavía conviene, pero prepará el reemplazo.'; } } return D;
}

/* de lo que manda la plataforma a lo que se decide: ventas, o charlas si el conjunto busca conversaciones */
function deRed(a, red = 'meta') {
  const T = k => a.h.reduce((t, h) => t + (h[k] || 0), 0), g = a.goal || ''; let k = 'rb', kind; if (red === 'meta') { kind = 'compra'; if (/CONVERSATION|REPLIES/.test(g) || !/OFFSITE|VALUE/.test(g) && !T('rb') && T('rm')) { k = 'rm'; kind = 'charla'; } else if (/LEAD/.test(g)) { k = 'rl'; kind = 'charla'; } }
  return { kind, h: a.h.map(h => ({ a: h.a, b: h.b, f: h.f || 0, s: h.s || 0, r: Math.round(h[k] || 0), i: h.i || 0, c: h.c || 0, v: h.v || 0, x: h.x || 0 })) };
}


return { judge, decide, limits, unit, fatigue, deRed };
}
