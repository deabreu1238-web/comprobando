// Lee páginas públicas para el agente de Embudos, y la Biblioteca de anuncios de Meta por su puerta oficial.
import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import { isIP, BlockList } from 'node:net';
import { gunzipSync, inflateSync, brotliDecompressSync } from 'node:zlib';
import { ruta, mal, str } from './web.js';
import { freno } from './cuentas.js';
import { pedir, Afuera } from './conexiones.js';
/* nadie puede usar este lector para mirar la red interna del hosting: solo direcciones públicas, y se conecta a la misma que se revisó */
const NO = new BlockList(); for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]]) NO.addSubnet(a, n, 'ipv4');
export const publica = (ip, f) => f === 6 ? /^[23]/.test(ip) && !/^(2002|2001:0?db8|2001:0{0,4}:|3fff):/i.test(ip) : !NO.check(ip, 'ipv4');
const prueba = () => process.env.LEER_PRUEBA || '';
const mirar = (h, o, cb) => dns.lookup(h, { all: true }, (e, L) => { if (e) return cb(e); if (!L.length || L.some(x => !publica(x.address, x.family))) return cb(Object.assign(new Error('privada'), { code: 'PRIVADA' })); o.all ? cb(null, L) : cb(null, L[0].address, L[0].family); });
function una(u, ms) {
  return new Promise((ok, no) => {
    const local = prueba() && u.host === prueba(); if (!local) { if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.port && !['80', '443'].includes(u.port) || isIP(u.hostname.replace(/[[\]]/g, '')) || !u.hostname.includes('.')) return no(Object.assign(new Error('direccion'), { code: 'PRIVADA' })); }
    const r = (u.protocol === 'https:' ? https : http).get(u, { ...(local ? {} : { lookup: mirar }), agent: false, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; lector de paginas)', Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'es-AR,es;q=0.9,en;q=0.5', 'Accept-Encoding': 'gzip, br' } }, x => { const L = []; let n = 0; x.on('data', c => { n += c.length; if (n > 3e6) { r.destroy(); fin(); } else L.push(c); }); const fin = () => { let b = Buffer.concat(L); const e = x.headers['content-encoding'], o = { maxOutputLength: 6e6 }; try { if (e === 'gzip') b = gunzipSync(b, o); else if (e === 'br') b = brotliDecompressSync(b, o); else if (e === 'deflate') b = inflateSync(b, o); } catch { b = Buffer.alloc(0); } ok({ st: x.statusCode, h: x.headers, b }); }; x.on('end', fin); x.on('error', no); });
    const t = setTimeout(() => r.destroy(Object.assign(new Error('tiempo'), { code: 'TIEMPO' })), ms); r.on('close', () => clearTimeout(t)); r.on('error', no);
  });
}
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', iexcl: '¡', iquest: '¿' };
const des = s => s.replace(/&(#x?[\da-f]+|[a-z]+);/gi, (m, e) => { if (e[0] !== '#') return ENT[e.toLowerCase()] ?? m; const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; });
export function aTexto(h) {
  const at = (rx) => { const m = rx.exec(h); return m ? des(m[1]).trim() : ''; }, T = at(/<title[^>]*>([^<]{0,300})/i), D = at(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']{0,600})/i), LD = [...h.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]{0,20000}?)<\/script>/gi)].map(m => m[1].trim()).filter(x => /"(offers|price|Product)"/.test(x)).join('\n').slice(0, 3000);
  const c = des(h.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg|template|iframe)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<img[^>]+alt=["']([^"']{4,200})["'][^>]*>/gi, ' [imagen: $1] ').replace(/<\/?(p|div|section|article|header|footer|li|ul|ol|h[1-6]|br|tr|td|button|a|label|main|nav|summary)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')).split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean), v = new Set(), R = []; for (const l of c) { if (v.has(l)) continue; v.add(l); R.push(l); }
  return [T && 'Título: ' + T, D && 'Descripción: ' + D, R.join('\n').slice(0, 38_000), LD && 'Datos del producto: ' + LD].filter(Boolean).join('\n');
}
ruta('POST', '/leer', 'editor', async ({ s, b }) => {
  await freno('lee:' + s.uid, 40, 3600); let u; try { u = new URL(str(b.url, 2000)); } catch { mal(400, 'link', 'Ese link no parece válido.'); } const PEGA = ' Abrila vos, copiá el texto y pegalo en el recuadro.', hasta = Date.now() + 20_000; let r;
  try { for (let i = 0; ; i++) { r = await una(u, Math.max(1000, hasta - Date.now())); if (![301, 302, 303, 307, 308].includes(r.st) || !r.h.location) break; if (i >= 4) mal(400, 'vueltas', 'Esa página redirige demasiadas veces.' + PEGA); u = new URL(r.h.location, u); } } catch (e) { if (e.st) throw e; mal(400, 'pagina', (e.code === 'PRIVADA' ? 'Esa dirección no es una página pública.' : 'No pude abrir esa página.') + PEGA); }
  if (r.st >= 400) mal(400, 'pagina', `La página contestó con error ${r.st}.` + PEGA); if (!/html/i.test(r.h['content-type'] || '')) mal(400, 'pagina', 'Ese link no lleva a una página.'); const t = aTexto(r.b.toString(/charset=(iso-8859-1|windows-1252)/i.test(r.h['content-type']) ? 'latin1' : 'utf8')); if (t.length < 200) mal(400, 'vacia', 'La página no dejó leer su texto.' + PEGA); return { texto: t, url: u.href };
});
/* la puerta oficial solo devuelve anuncios comerciales que se mostraron en la Unión Europea o el Reino Unido */
const EU = new Set(['ES', 'IT', 'FR', 'DE', 'PT', 'GB']);
ruta('POST', '/biblioteca', 'editor', async ({ s, b }) => {
  const T = process.env.META_BIBLIOTECA_TOKEN || ''; if (!T) mal(503, 'config', 'La Biblioteca oficial no está configurada.'); await freno('bib:' + s.uid, 30, 3600); const t = str(b.q, 100), p = EU.has(b.pais) ? b.pais : 'ES'; if (!t) mal(400, 'q', 'Escribí qué querés buscar.');
  const u = new URL((process.env.META_URL_PRUEBA || 'https://graph.facebook.com') + '/' + (process.env.META_VERSION || 'v27.0') + '/ads_archive'); u.search = new URLSearchParams({ search_terms: t, ad_reached_countries: JSON.stringify([p]), ad_type: 'ALL', ad_active_status: 'ACTIVE', limit: '100', fields: 'id,page_name,ad_creative_bodies,ad_creative_link_titles,ad_creative_link_captions,ad_delivery_start_time,eu_total_reach' });
  let r; try { r = await pedir('Meta', u, { headers: { Authorization: 'Bearer ' + T } }); } catch (e) { if (e instanceof Afuera) mal(502, 'afuera', e.message); throw e; } if (!r.ok) { console.error('biblioteca', r.st, r.d && r.d.error && r.d.error.code); mal(502, 'afuera', 'La Biblioteca oficial de Meta no contestó bien. Avisale al dueño del sitio.'); }
  const M = new Map(); for (const a of r.d.data || []) { const tx = ((a.ad_creative_bodies || [])[0] || '').trim(), k = a.page_name + '|' + tx.slice(0, 200), x = M.get(k), d = Date.parse(a.ad_delivery_start_time) || null; if (x) { x.copias++; x.alc += Number(a.eu_total_reach) || 0; if (d && (!x.desde || d < x.desde)) x.desde = d; } else M.set(k, { id: String(a.id), marca: a.page_name || '', desde: d, copias: 1, texto: [tx, (a.ad_creative_link_titles || [])[0]].filter(Boolean).join('\n').slice(0, 1200), dom: ((a.ad_creative_link_captions || [])[0] || '').toLowerCase().slice(0, 120), cta: '', alc: Number(a.eu_total_reach) || 0, link: 'https://www.facebook.com/ads/library/?id=' + encodeURIComponent(a.id) }); }
  return { pais: p, ads: [...M.values()] };
});
