/* Cuentas exactas. Nada de esto lo hace la IA. */
const NUM0 = { precio: null, costo: null, envio: 0, pago: 6, impuestos: 4, plataforma: 1, cuotas: 0, devol: 3, meta: 15, fijos: 0 };
/* contribución = lo que queda de una venta antes de pagar publicidad. En una devolución se reintegra la plata, vuelve el producto y se pierde el envío. */
function cuentas(i, precio = i.precio, costo = i.costo) {
  const c = { ...NUM0, ...i }; if (!(precio > 0) || costo == null || !(costo >= 0)) return null; const pc = x => (x || 0) / 100, ok = 1 - pc(c.devol);
  const gastos = precio * (pc(c.pago) + pc(c.impuestos) + pc(c.plataforma) + pc(c.cuotas)), contrib = ok * (precio - costo - gastos) - (c.envio || 0), ingreso = precio * ok, ganancia = ingreso * pc(c.meta), cpaMax = contrib, cpa = contrib - ganancia;
  return { precio, costo, gastos, envio: c.envio || 0, ok, ingreso, contrib, margen: contrib / precio, cpaMax, cpa, roas: contrib > 0 ? precio / contrib : null, roasMeta: cpa > 0 ? precio / cpa : null, ganancia, ventasFijos: c.fijos > 0 && ganancia > 0 ? Math.ceil(c.fijos / ganancia) : null };
}
/* cuánto poner para probar sin adivinar: gasto por anuncio antes de decidir y total de la prueba */
function prueba(cpa, anuncios = 4, dias = 7) { if (!(cpa > 0)) return null; const porAnuncio = cpa * 2.5; return { porAnuncio, total: porAnuncio * anuncios, dia: porAnuncio * anuncios / dias, dias, anuncios }; }
/* probabilidad de ver n ventas o menos si el anuncio rindiera justo lo que tiene que rendir */
function pMenos(n, e) { let t = Math.exp(-e), s = t; for (let k = 1; k <= n; k++) { t *= e / k; s += t; } return Math.min(1, s); }
function decidir(gasto, ventas, cpa) {
  if (!(cpa > 0) || !(gasto >= 0)) return { d: 'nada', por: 'Falta el costo por venta que buscás.' }; const e = gasto / cpa, n = Math.round(ventas || 0), cp = n ? gasto / n : null;
  if (gasto === 0) return { d: 'nada', por: 'Todavía no gastó.', cp }; const abajo = pMenos(n, e), arriba = n ? 1 - pMenos(n - 1, e) : 1;
  if (abajo < .1) return { d: 'apagar', por: `Con ese gasto tendría que haber traído cerca de ${Math.max(1, Math.round(e))} ventas y trajo ${n}. No se explica por mala suerte.`, cp };
  if (n >= 3 && arriba < .15) return { d: 'escalar', por: `Vende más barato de lo que necesitás y ya son ${n} ventas.`, cp };
  if (cp && cp <= cpa) return { d: 'seguir', por: 'Viene bien, pero son pocas ventas para estar seguros.', cp };
  return { d: 'seguir', por: 'Todavía no gastó lo suficiente para decidir.', cp };
}
/* lee una tabla pegada de cualquier administrador de anuncios */
const COLS = { nombre: /^(nombre del anuncio|anuncio|ad name|nombre|name|ad)$/i, gasto: /(importe gastado|gasto|amount spent|spend|cost|costo)(?!.*(por|per))/i, ventas: /^(compras|purchases|ventas|resultados?|results?|conversiones|conversions|pedidos)( en el sitio web)?$/i, impr: /^(impresiones|impressions|impr\.?)$/i, clics: /(clics en el enlace|link clicks|^clics|^clicks)/i, valor: /(valor de conversi[oó]n|conversion value|ingresos|revenue|facturaci[oó]n)/i };
function leerTabla(t) {
  const F = String(t || '').split(/\r?\n/).filter(x => x.trim()); if (F.length < 2) return { L: [], falta: ['nombre', 'gasto', 'ventas'] }; const sep = ['\t', ';', ','].map(s => [s, F[0].split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const corta = f => { const R = []; let x = '', q = false; for (const c of f) { if (c === '"') q = !q; else if (c === sep && !q) { R.push(x.trim()); x = ''; } else x += c; } R.push(x.trim()); return R; };
  const H = corta(F[0]).map(h => h.replace(/\s*\([^)]*\)\s*$/, '')), ix = {}; for (const k in COLS) { const i = H.findIndex((h, n) => COLS[k].test(h) && !Object.values(ix).includes(n)); if (i >= 0) ix[k] = i; }
  const falta = ['nombre', 'gasto', 'ventas'].filter(k => ix[k] === undefined); if (falta.length) return { L: [], falta };
  const M = {}; for (const f of F.slice(1)) { const c = corta(f), nombre = c[ix.nombre]; if (!nombre || /^(total|resultados de)/i.test(nombre)) continue; const x = M[nombre] ||= { nombre, gasto: 0, ventas: 0, impr: 0, clics: 0, valor: 0 }; for (const k of ['gasto', 'ventas', 'impr', 'clics', 'valor']) if (ix[k] !== undefined) x[k] += numero(c[ix[k]]) || 0; } return { L: Object.values(M), falta: [] };
}
