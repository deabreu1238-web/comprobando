// Pasa lo que se ve en el escenario a un canvas: lo serializa como SVG, con canvas, imágenes y letras adentro.
const S = new XMLSerializer(), cache = new Map<string, Promise<string>>(), b64 = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = no; r.readAsDataURL(b); });
export const comoDato = (u: string) => { let p = cache.get(u); if (!p) cache.set(u, p = fetch(u).then(r => { if (!r.ok) throw Error('no está ' + u); return r.blob(); }).then(b64)); return p; };
type M = Record<string, [string, string][]>; let mapa: M = {}, base = ''; const puestas = new Map<string, Promise<any>>();
export const fuentesEn = (m: M, b: string) => { mapa = m; base = b; };
const nombres = (s: string) => Object.keys(mapa).filter(f => s.includes(f));
export async function pedirFuentes(txt: string) { const L = nombres(txt); await Promise.all(L.map(f => { let p = puestas.get(f); if (!p) puestas.set(f, p = Promise.all(mapa[f].map(async ([a, w]) => { const d = await comoDato(base + a), F = new FontFace(f, `url(${d})`, { weight: w }); await F.load(); (document as any).fonts.add(F); return `@font-face{font-family:'${f}';font-weight:${w};src:url(${d}) format('woff2')}`; })).then(l => l.join(''))); return p; })); return L; }
let cssF = '', cssK = '';
export async function aImagen(raiz: HTMLElement, W: number, H: number): Promise<HTMLImageElement> {
  const cl = raiz.cloneNode(true) as HTMLElement, O = raiz.querySelectorAll('canvas'), N = cl.querySelectorAll('canvas');
  O.forEach((c, i) => { const im = document.createElement('img'), n = N[i]; for (const a of Array.from(n.attributes)) if (a.name !== 'width' && a.name !== 'height') im.setAttribute(a.name, a.value); const s = getComputedStyle(c); im.style.width = s.width; im.style.height = s.height; if (c.width && c.height) try { im.src = c.toDataURL('image/png'); } catch { } n.replaceWith(im); });
  await Promise.all(Array.from(cl.querySelectorAll('img')).map(async im => { const u = im.getAttribute('src'); if (u && !u.startsWith('data:')) im.setAttribute('src', await comoDato(u).catch(() => '')); }));
  await Promise.all(Array.from(cl.querySelectorAll('image')).map(async im => { const u = im.getAttribute('href') || im.getAttribute('xlink:href'); if (u && !u.startsWith('data:')) { im.removeAttribute('xlink:href'); im.setAttribute('href', await comoDato(u).catch(() => '')); } }));
  cl.querySelectorAll('script').forEach(s => s.remove()); let x = S.serializeToString(cl); const blobs = [...new Set(x.match(/blob:[^"')&]+/g) || [])]; for (const u of blobs) x = x.split(u).join(await comoDato(u)); const L = await pedirFuentes(x), k = L.join(); if (k !== cssK) { cssK = k; cssF = (await Promise.all(L.map(f => puestas.get(f)))).join(''); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><style>${cssF}</style></defs><foreignObject x="0" y="0" width="${W}" height="${H}">${x}</foreignObject></svg>`;
  const im = new Image(); im.decoding = 'sync'; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); return im;
}
