/* Lo que usan la pantalla y el servidor por igual: textos, plata, formas y JSON. Sin nada del navegador. */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const copia = o => JSON.parse(JSON.stringify(o));
const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios || uno + 's'}`;
const linkOk = u => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : ''; } catch { return ''; } };
const dominio = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const MON = { ARS: '$', USD: 'US$', EUR: '€', MXN: 'MX$', CLP: 'CLP ', COP: 'COP ', UYU: 'UYU ' };
const plata = (n, m = 'ARS') => n == null || !isFinite(n) ? 'sin dato' : (n < 0 ? '-' : '') + (MON[m] || m + ' ') + Math.abs(n).toLocaleString('es-AR', { maximumFractionDigits: Math.abs(n) < 100 && m !== 'ARS' ? 2 : 0 });
/* entiende 1.234,56 y 1,234.56 */
function numero(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  let s = String(v ?? '').replace(/[^\d.,-]/g, ''); if (!/\d/.test(s)) return null;
  const c = s.lastIndexOf(','), p = s.lastIndexOf('.');
  if (c >= 0 && p >= 0) s = c > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (c >= 0) s = /^-?\d{1,3}(,\d{3})+$/.test(s) && s.split(',').length > 2 ? s.replace(/,/g, '') : s.replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s); return isFinite(n) ? n : null;
}
const falla = m => Object.assign(new Error(m), { propio: 1 });
function sacarJson(t) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw Object.assign(new Error('json'), { code: 'invalid_json' }); const x = t.slice(a, b + 1); for (const y of [x, x.replace(/,\s*([}\]])/g, '$1'), x.replace(/[\u0000-\u001f]+/g, ' ').replace(/,\s*([}\]])/g, '$1')]) { try { return JSON.parse(y); } catch {} } throw Object.assign(new Error('json'), { code: 'invalid_json' }); }

/* ---------- formas: describen lo que devuelve un agente, lo validan y lo muestran ---------- */
const T = (d, l, o) => ({ k: 't', d, l, ...o }), Nu = (d, l, o) => ({ k: 'n', d, l, ...o }), En = (v, l, o) => ({ k: 'e', v, l, ...o }), U = (d, l) => ({ k: 'u', d, l }), Li = (de, l, o) => ({ k: 'l', de, l, ...o }), Ob = (c, l, o) => ({ k: 'o', c, l, ...o });
const muestra = f => f.k === 't' ? f.d || 'texto' : f.k === 'n' ? (f.d || 'número') + ' (solo el número, o null)' : f.k === 'e' ? f.v.join(' | ') : f.k === 'u' ? f.d || 'https://… de una página que hayas encontrado, o ""' : f.k === 'l' ? [muestra(f.de), ...(f.n ? [`(entre ${f.n[0]} y ${f.n[1]} elementos)`] : [])] : Object.fromEntries(Object.entries(f.c).map(([k, x]) => [k, muestra(x)]));
function limpiar(f, v) {
  if (f.k === 't') return (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '').trim().slice(0, f.max || 1600);
  if (f.k === 'n') return numero(v); if (f.k === 'e') { const q = x => String(x ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); return f.v.includes(v) ? v : f.v.find(x => q(x) === q(v)) ?? f.v[f.v.length - 1]; } if (f.k === 'u') return typeof v === 'string' ? linkOk(v.trim()) : '';
  if (f.k === 'l') return (Array.isArray(v) ? v : []).slice(0, f.n ? f.n[1] + 2 : 12).map(x => limpiar(f.de, x)).filter(x => typeof x === 'string' ? x : x && Object.values(x).some(y => y && (typeof y !== 'object' || y.length)));
  const o = {}; for (const k in f.c) o[k] = limpiar(f.c[k], v && typeof v === 'object' ? v[k] : undefined); return o;
}
const enRuta = (o, r) => r.split('.').reduce((a, k) => a == null ? a : a[k], o);
function ponerRuta(o, r, v) { const K = r.split('.'), u = K.pop(), d = K.reduce((a, k) => a[k], o); d[u] = v; }
const luz = h => { const c = [1, 3, 5].map(i => { const x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
