/* La página de producto: vista previa y archivos para subir. */
function datosTienda(p) { const d = p.e.tienda.d, k = look(camino(p)), n = p.e.numeros && p.e.numeros.d, of = p.e.oferta && p.e.oferta.d, m = p.partida.moneda; return { d, k, m, of, prod: actual(p) || { nombre: p.nombre }, precio: (of && of.paquetes[0] && of.paquetes[0].precio) || (n && n.precio) || null, paquetes: of ? of.paquetes.filter(x => x.precio) : [] }; }
const CSS_T = `R{--l:color-mix(in srgb,var(--t) 16%,transparent);--g:color-mix(in srgb,var(--t) 70%,var(--f));--v:color-mix(in srgb,var(--a) 9%,var(--f));background:var(--f);color:var(--t);font-size:17px;line-height:1.55;-webkit-font-smoothing:antialiased}
R *,R *::before{box-sizing:border-box}
R :is(h1,h2,h3){font-family:var(--ft);font-weight:700;line-height:1.02;letter-spacing:-.025em;margin:0;text-wrap:balance}
R p{margin:0;text-wrap:pretty}
R img{display:block;width:100%;height:100%;object-fit:cover}
R .z{max-width:1180px;margin:0 auto;padding-inline:clamp(18px,4vw,40px)}
R .av{background:var(--t);color:var(--f);text-align:center;font-size:14px;padding:9px 18px}
R .mk{display:flex;align-items:center;gap:10px;padding-block:20px;font:700 24px var(--ft);letter-spacing:-.02em}
R .h{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:clamp(24px,5vw,72px);padding-bottom:clamp(56px,8vw,110px)}
R .ga{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;align-content:start}
R .ga>*{aspect-ratio:4/5;overflow:hidden;border-radius:6px;background:var(--v);display:grid;place-items:center}
R .ga>:first-child{grid-column:1/-1;aspect-ratio:1}
R .bu{display:grid;gap:22px;align-content:start;position:sticky;top:24px;height:max-content}
R h1{font-size:clamp(36px,4.6vw,62px)}
R .ba{font-size:19px;color:var(--g)}
R .pr{font:700 34px var(--ft);letter-spacing:-.02em}
R .pq{display:grid;gap:8px}
R .pq div{display:grid;grid-template-columns:1fr auto;gap:2px 16px;border:1.5px solid var(--l);border-radius:8px;padding:14px 16px}
R .pq div:first-child{border-color:var(--a);background:var(--v)}
R .pq span{font-size:14px;color:var(--g);grid-column:1/-1}
R .bt{display:block;text-align:center;background:var(--a);color:var(--s);padding:19px 24px;border-radius:8px;font:700 18px var(--fx);text-decoration:none;border:0;width:100%;cursor:pointer}
R ul,R ol{margin:0;padding:0;list-style:none}
R .pu{display:grid;gap:10px;font-size:16px}
R .pu li{padding-left:28px;position:relative}
R .pu li::before{content:"";position:absolute;left:2px;top:.42em;width:12px;height:6px;border:solid var(--a);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg)}
R .pl{background:var(--t);color:var(--f);display:grid;grid-template-columns:1fr 1fr;align-items:stretch}
R .pl.so{grid-template-columns:1fr}
R .pl .im{min-height:460px;max-height:760px}
R .pl .tx{padding:clamp(48px,7vw,110px) clamp(22px,6vw,96px);display:grid;gap:26px;align-content:center;max-width:760px}
R .pl .tx p:first-child{font:700 clamp(26px,3vw,42px)/1.12 var(--ft);letter-spacing:-.02em}
R .pl .tx p+p{opacity:.84;font-size:18px}
R .se{padding-block:clamp(60px,8vw,120px)}
R .be{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:44px 40px}
R .be h3{font-size:clamp(23px,2.2vw,30px);margin-bottom:12px}
R .be p{color:var(--g)}
R h2{font-size:clamp(32px,4vw,52px);margin-bottom:clamp(26px,3.6vw,48px)}
R .pa{background:var(--v)}
R .pa ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:36px;counter-reset:n}
R .pa li{counter-increment:n;font-size:18px}
R .pa li::before{content:counter(n);display:block;font:700 64px/1 var(--ft);color:var(--a);margin-bottom:14px;letter-spacing:-.04em}
R table{width:100%;border-collapse:collapse}
R :is(td,th){padding:18px 16px;text-align:left;vertical-align:top;border-top:1px solid var(--l);width:34%}
R thead th{border:0;font:700 20px var(--ft)}
R :is(td,th):nth-child(2){background:var(--v);font-weight:600}
R thead th:nth-child(2){color:var(--a);border-radius:10px 10px 0 0}
R td:first-child{padding-left:0;color:var(--g)}
R .ga2{background:var(--a);color:var(--s)}
R .ga2 .z{display:grid;grid-template-columns:1fr 1.4fr;gap:30px 60px;align-items:start}
R .ga2 h2{margin:0}
R .ga2 p{font-size:clamp(19px,1.9vw,24px)}
R .fq{display:grid;grid-template-columns:1fr 1.6fr;gap:30px 60px}
R details{border-top:1px solid var(--l);padding:20px 0}
R summary{cursor:pointer;font-weight:650;font-size:19px;list-style:none;display:flex;justify-content:space-between;gap:20px}
R summary::-webkit-details-marker{display:none}
R summary::after{content:"+";font-weight:400;font-size:26px;line-height:1}
R details[open] summary::after{content:"\\2212"}
R details p{padding-top:10px;color:var(--g)}
R .fi{display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between;border-top:1px solid var(--l);padding-block:34px;font:700 30px var(--ft);letter-spacing:-.02em}
R .fi .bt{width:auto;min-width:240px}
@media(max-width:820px){R .h,R .pl,R .ga2 .z,R .fq{grid-template-columns:1fr}
R .bu{position:static}
R .ga{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:calc(-1*clamp(18px,4vw,40px));gap:4px;scrollbar-width:none}
R .ga>*,R .ga>:first-child{flex:0 0 88%;aspect-ratio:4/5;scroll-snap-align:start;border-radius:0}
R .ga>:only-child{flex-basis:100%}
R .pl .im{min-height:0;aspect-ratio:1}
R .mk{padding-block:14px;font-size:21px}
R :is(td,th){padding:14px 10px;font-size:15px}
R thead th{font-size:16px}}`;
const cssTienda = (k, r) => `${r}{--f:${k.fondo};--t:${k.tinta};--a:${k.acento};--s:${k.sobre};--ft:"${k.titulos}",system-ui,sans-serif;--fx:"${k.texto}",system-ui,sans-serif;font-family:var(--fx)}` + CSS_T.replace(/\bR(?=[ {,])/g, r);
function cuerpoTienda(D, o) {
  const { d, k } = D, e = esc, bot = o.boton(e(d.boton || 'Comprar')), F = o.fotos.length ? o.fotos : [simbolo(k, k.acento, 180)], hay = o.fotos.length, otra = o.fotos[1] || o.fotos[0], mk = `${simbolo(k, k.acento, 30)}${e(k.nombre)}`;
  return `${D.of && D.of.envio ? `<p class="av">${e(D.of.envio)}</p>` : ''}<header class="z mk">${mk}</header><section class="z h"><div class="ga">${F.slice(0, hay > 2 ? 3 : 1).map(f => `<div>${f}</div>`).join('')}</div><div class="bu"><h1>${e(d.titular)}</h1><p class="ba">${e(d.bajada)}</p>${o.precio ? `<p class="pr">${o.precio}</p>` : ''}${D.paquetes.length > 1 ? `<div class="pq">${D.paquetes.map(x => `<div><b>${e(x.nombre)}</b><b>${e(plata(x.precio, D.m))}</b><span>${e(x.incluye)}</span></div>`).join('')}</div>` : ''}${bot}<ul class="pu">${d.puntos.map(x => `<li>${e(x)}</li>`).join('')}</ul></div></section>
${d.problema ? `<section class="pl ${hay ? '' : 'so'}"><div class="tx"><p>${e(d.problema)}</p><p>${e(d.solucion)}</p></div>${hay ? `<div class="im">${o.fotos[3] || otra}</div>` : ''}</section>` : ''}
<section class="z se be">${d.beneficios.map(x => `<div><h3>${e(x.titulo)}</h3><p>${e(x.detalle)}</p></div>`).join('')}</section>
${d.pasos.length ? `<section class="pa"><div class="z se"><h2>Cómo se usa</h2><ol>${d.pasos.map(x => `<li>${e(x)}</li>`).join('')}</ol></div></section>` : ''}
${d.compara.length ? `<section class="z se"><table><thead><tr><th></th><th>${e(k.nombre)}</th><th>Lo de siempre</th></tr></thead><tbody>${d.compara.map(x => `<tr><td>${e(x.punto)}</td><td>${e(x.nosotros)}</td><td>${e(x.otros)}</td></tr>`).join('')}</tbody></table></section>` : ''}
${D.of && D.of.garantia ? `<section class="ga2"><div class="z se"><h2>Garantía</h2><p>${e(D.of.garantia)}</p></div></section>` : ''}
<section class="z se fq"><h2>Preguntas</h2><div>${d.preguntas.map(x => `<details><summary>${e(x.p)}</summary><p>${e(x.r)}</p></details>`).join('')}</div></section><footer class="z"><div class="fi"><span>${e(k.nombre)}</span><div>${bot}</div></div></footer>`;
}
const letrasTienda = k => `https://fonts.googleapis.com/css2?${[...new Set([k.titulos, k.texto])].map(f => 'family=' + f.replace(/ /g, '+') + (f === 'Anton' ? '' : ':wght@400..700')).join('&')}&display=swap`;
async function paginaTienda(p) { const D = datosTienda(p), F = await fotosUrl(p); return `<!DOCTYPE html>\n<html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(D.d.seo_titulo || D.d.titular)}</title><meta name="description" content="${esc(D.d.seo)}"><link rel="stylesheet" href="${esc(letrasTienda(D.k))}"><style>body{margin:0}${cssTienda(D.k, '.rm')}</style></head><body><main class="rm">${cuerpoTienda(D, { fotos: F.map(f => `<img src="${f}" alt="${esc(D.prod.nombre)}">`), precio: D.precio && esc(plata(D.precio, D.m)), boton: t => `<a class="bt" href="#comprar">${t}</a>` })}</main></body></html>`; }
/* sección para Shopify: usa el producto, la foto y el precio reales de la tienda */
const sinLiquid = s => s.replace(/\{(?=[{%])/g, '&#123;');
function seccionShopify(p) { const D = datosTienda(p); return `{%- comment -%} Pegala en Contenido del tema, carpeta sections, como ramal-producto.liquid, y sumala a la plantilla de producto. {%- endcomment -%}\n<link rel="stylesheet" href="${letrasTienda(D.k)}">\n<style>${cssTienda(D.k, '.rm').replace(/\{(?=\{|%)/g, '{ ')}</style>\n<div class="rm">${sinLiquid(cuerpoTienda(D, { fotos: ['@@FOTO0@@', '@@FOTO1@@', '@@FOTO2@@', '@@FOTO3@@'], precio: '@@PRECIO@@', boton: t => `@@FORM@@${t}@@FIN@@` })).replace(/@@FOTO(\d)@@/g, (_, n) => `{% assign foto = product.images[${n}] | default: product.featured_image %}{% if foto %}{{ foto | image_url: width: 1400 | image_tag: loading: '${n === '0' ? 'eager' : 'lazy'}' }}{% endif %}`).replaceAll('@@PRECIO@@', '{{ product.selected_or_first_available_variant.price | money }}').replaceAll('@@FORM@@', `{% form 'product', product %}<input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}"><button class="bt" type="submit"{% unless product.available %} disabled{% endunless %}>`).replaceAll('@@FIN@@', '</button>{% endform %}')}</div>\n{% schema %}\n{ "name": "Ramal producto", "tag": "div", "enabled_on": { "templates": ["product"] }, "presets": [{ "name": "Ramal producto" }] }\n{% endschema %}\n`; }
/* descripción para pegar en cualquier tienda */
function descripcion(p) { const { d, of } = datosTienda(p), e = esc; return `<p><strong>${e(d.titular)}</strong></p>\n<p>${e(d.bajada)}</p>\n<p>${e(d.solucion)}</p>\n<ul>\n${d.beneficios.map(x => `<li><strong>${e(x.titulo)}.</strong> ${e(x.detalle)}</li>`).join('\n')}\n</ul>\n<h3>Cómo se usa</h3>\n<ol>\n${d.pasos.map(x => `<li>${e(x)}</li>`).join('\n')}\n</ol>${of && of.garantia ? `\n<h3>Garantía</h3>\n<p>${e(of.garantia)}</p>` : ''}\n<h3>Preguntas</h3>\n${d.preguntas.map(x => `<p><strong>${e(x.p)}</strong><br>${e(x.r)}</p>`).join('\n')}`; }
function csvShopify(p) { const D = datosTienda(p), q = v => { v = String(v ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }, c = { Handle: archivo(D.prod.nombre), Title: D.prod.nombre, 'Body (HTML)': descripcion(p), Vendor: D.k.nombre, Published: 'FALSE', 'Option1 Name': 'Title', 'Option1 Value': 'Default Title', 'Variant Inventory Policy': 'deny', 'Variant Fulfillment Service': 'manual', 'Variant Price': D.precio ?? '', 'Variant Requires Shipping': 'TRUE', 'Variant Taxable': 'TRUE', 'SEO Title': D.d.seo_titulo, 'SEO Description': D.d.seo, Status: 'draft' }; return Object.keys(c).join(',') + '\n' + Object.values(c).map(q).join(',') + '\n'; }
