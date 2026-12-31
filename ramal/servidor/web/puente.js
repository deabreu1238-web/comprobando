/* Puente: hace que Ramal use tu servidor para la IA, la nube y las descargas. Se carga antes que todo. */
(() => {
  const ck = n => (document.cookie.split('; ').find(x => x.startsWith(n + '=')) || '').slice(n.length + 1), SP = ck('ramal_esp'), fuera = () => location.replace('/entrar?volver=' + encodeURIComponent(location.hash));
  if (!SP) { fuera(); throw new Error('Sin sesión'); }
  /* cada espacio tiene su propio guardado en el navegador: dos marcas en la misma compu nunca se mezclan */
  const NS = 'r' + SP + ':', io = IDBFactory.prototype.open; IDBFactory.prototype.open = function (n, ...a) { return io.call(this, NS + n, ...a); };
  for (const m of ['getItem', 'setItem', 'removeItem']) { const f = Storage.prototype[m]; Storage.prototype[m] = function (k, ...a) { return f.call(this, this === localStorage ? NS + k : k, ...a); }; }
  if (navigator.locks) { const r = navigator.locks.request.bind(navigator.locks); navigator.locks.request = (n, ...a) => r(NS + n, ...a); }
  const err = (code, o) => Object.assign(new Error(o && o.msg || code), { code, ...o });
  async function api(path, o = {}) {
    let r; try { r = await fetch('/api' + path, { method: o.body !== undefined || o.raw ? 'POST' : 'GET', ...o, headers: { 'x-ramal': '1', 'x-espacio': SP, ...(o.body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...o.headers }, body: o.raw || (o.body !== undefined ? JSON.stringify(o.body) : undefined), credentials: 'same-origin' }); } catch (e) { throw err(e.name === 'AbortError' ? 'cancelled' : 'unavailable', { msg: 'No hay conexión con el servidor.' }); }
    if (r.ok) return o.stream ? r : r.json(); const d = await r.json().catch(() => ({})); if (r.status === 401 && d.error === 'session_expired') fuera(); if (d.error === 'otro_espacio') location.reload(); throw err(r.status >= 500 && !d.msg ? 'unavailable' : d.error || 'unavailable', { ...d, st: r.status });
  }
  /* ---------- nube: una sola vuelta trae todo, y nunca pisa lo que se está guardando ---------- */
  /* de qué versión salió lo que hay en pantalla. Si el servidor avanzó mientras editabas, se juntan las dos partes: tu cambio y lo que entregaron los agentes */
  const de = new Map(), jj = x => JSON.stringify(x), junta = (b, m, s) => { const r = {}; for (const k of new Set([...Object.keys(s), ...Object.keys(m)])) { const v = jj(m[k]) === jj(b[k]) ? s[k] : m[k]; if (v !== undefined) r[k] = v; } return r; };
  function unir(b, m, s) { const r = junta(b, m, s); r.e = junta(b.e || {}, m.e || {}, s.e || {}); /* si los dos cambiaron la misma estación queda la tuya, y la otra pasa a versiones anteriores */ for (const k in r.e) { const y = (s.e || {})[k], b0 = (b.e || {})[k], m0 = (m.e || {})[k]; if (y && y.d && m0 && jj(m0) !== jj(b0) && jj(y.d) !== jj(b0 && b0.d) && jj(y.d) !== jj(m0.d)) r.e[k] = { ...m0, h: [{ d: y.d, t: y.t, pick: y.pick || 0, rv: y.rv || null }, ...(m0.h || [])].slice(0, 4) }; } const D = new Map(); for (const x of [...(m.diario || []), ...(s.diario || [])]) D.set(x.t + x.e + x.m, x); r.diario = [...D.values()].sort((x, y) => y.t - x.t).slice(0, 40); r.upd = Date.now(); r.rev = Math.random().toString(36).slice(2); return r; }
  const rev = new Map(), OYE = {}; let vuelos = 0, marca = 0, vivo = true, reloj, andando = false; const pend = k => { try { return sucio.has(k); } catch { return false; } };
  async function ver() {
    if (!vivo || andando) return; andando = true; clearTimeout(reloj); const m0 = marca; let espera = document.hidden ? 120000 : 20000;
    try { const L = await api('/fichas'); if (vuelos || marca !== m0) espera = 1500; else { const R = {}; for (const { k, data } of L) { const [c, id] = k.split('/'); (R[c] ||= []).push({ id, data: () => data }); if (!pend(k) || !rev.has(k)) { rev.set(k, data.rev || ''); if (c === 'proyectos') de.set(k, jj(data)); } } for (const c in OYE) OYE[c].cb({ metadata: { fromCache: false }, docs: R[c] || [] }); } } catch (e) { for (const c in OYE) OYE[c].mal && OYE[c].mal(e); if (e.code === 'session_expired' || e.st === 403) vivo = false; }
    andando = false; reloj = setTimeout(ver, espera);
  }
  addEventListener('focus', () => ver());
  const vuelo = async f => { vuelos++; marca++; try { return await f(); } finally { vuelos--; marca++; } };
  const db = { doc: k => { const [c, id] = k.split('/'), u = `/ficha/${c}/${encodeURIComponent(id)}`; return { set: data => vuelo(async () => { try { await api(u, { body: { data, base: rev.get(k) || '' } }); rev.set(k, data.rev || ''); if (c === 'proyectos') de.set(k, jj(data)); } catch (e) { if (e.code === 'conflicto' && de.has(k)) { for (let i = 0; i < 4; i++) { const s = await api(u); if (!s.existe) break; try { await api(u, { body: { data: unir(JSON.parse(de.get(k)), data, s.data), base: s.data.rev || '' } }); setTimeout(ver, 50); return; } catch (x) { if (x.code !== 'conflicto') throw x; } } } if (e.code === 'conflicto') { rev.delete(k); setTimeout(ver, 300); } throw e; } }), delete: () => vuelo(async () => { await api(u, { method: 'DELETE' }); rev.delete(k); }) }; }, collection: c => ({ onSnapshot(cb, mal) { OYE[c] = { cb, mal }; clearTimeout(reloj); reloj = setTimeout(ver, 0); return () => delete OYE[c]; } }) };
  /* ---------- inteligencia ---------- */
  const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = no; r.readAsDataURL(b); });
  async function achicar(b, q) { const i = await createImageBitmap(b), c = document.createElement('canvas'), k = Math.min(1, 1400 / Math.max(i.width, i.height)) * q; c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .74)); }
  async function fotos(L) { L = L.filter(b => b instanceof Blob); for (let q = 1; L.reduce((t, b) => t + b.size, 0) > 2.6e6 && q > .3; q *= .75) L = await Promise.all(L.map(b => achicar(b, q))); return Promise.all(L.map(async b => ({ type: 'image', source: { type: 'base64', media_type: /png|webp|gif/.test(b.type) ? b.type : 'image/jpeg', data: await b64(b) } }))); }
  async function ronda(messages, o, tools, previo) {
    let r; try { r = await api('/ia', { body: { messages, tier: o.modelTier, web: !!o.webSearch, tools, metodo: o.metodo || undefined }, signal: o.signal, stream: true }); } catch (e) { e.text = previo; if (['tope', 'invalid_json', 'pedido'].includes(e.code)) e.message = e.msg || e.message; throw e; }
    const rd = r.body.getReader(), D = new TextDecoder(); let buf = '', t = previo, fin = null;
    try { for (;;) { const { done, value } = await rd.read(); if (done) break; buf += D.decode(value, { stream: true }); let i; while ((i = buf.indexOf('\n\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 2); if (!l.startsWith('data: ')) continue; const d = JSON.parse(l.slice(6)); if (d.t) { t += d.t; o.onText && o.onText({ text: t }); } else if (d.end) fin = d.end; else if (d.err) throw err(d.err, { text: t }); } } } catch (e) { if (e.code && typeof e.code === 'string') throw e; throw err(o.signal && o.signal.aborted ? 'cancelled' : 'cortado', { text: t }); }
    if (!fin) throw err(o.signal && o.signal.aborted ? 'cancelled' : 'cortado', { text: t }); return { ...fin, vivo: t };
  }
  async function pedir(input, o = {}) {
    let M = typeof input === 'string' ? [{ role: 'user', content: input }] : input.map(m => ({ ...m })); if (o.images && o.images.length) { const u = M[M.length - 1]; u.content = [...await fotos(o.images), { type: 'text', text: u.content }]; }
    const tools = (o.tools || []).map(t => ({ name: t.name, description: t.description, input_schema: t.inputSchema })), src = new Map(); let texto = '', stop = '', vivo = '', metodo = [];
    for (let i = 0; i < 9; i++) {
      const r = await ronda(M, o, tools, vivo); stop = r.stop; metodo = r.metodo || metodo; for (const f of r.fuentes || []) src.set(f.url, f); const t = r.content.filter(x => x.type === 'text').map(x => { for (const c of x.citations || []) if (c.url) src.set(c.url, { url: c.url, title: c.title || c.url }); return x.text; }).join(''); texto += (texto && t ? '\n\n' : '') + t; vivo = texto ? texto + '\n\n' : '';
      if (stop !== 'tool_use') break; const R = []; for (const x of r.content) if (x.type === 'tool_use') { const T = (o.tools || []).find(t => t.name === x.name); try { if (!T) throw Error('Esa herramienta no existe.'); const v = await T.execute(x.input); R.push({ type: 'tool_result', tool_use_id: x.id, content: typeof v === 'string' ? v : JSON.stringify(v) }); } catch (e) { R.push({ type: 'tool_result', tool_use_id: x.id, is_error: true, content: String(e.message || 'error').slice(0, 500) }); } }
      M = [...M, { role: 'assistant', content: r.content }, { role: 'user', content: R }];
    }
    return { text: texto, truncated: stop === 'max_tokens', sources: [...src.values()], metodo };
  }
  const SAMPLE = pedir; SAMPLE.limits = async () => { const d = await api('/ia'); if (!d.hay) throw err('sampling_disabled'); return { images: { maxCount: 5 }, webSearch: true, tools: true }; };
  SAMPLE.json = async (input, o) => { const r = await pedir(input, o), t = r.text, a = t.indexOf('{'), b = t.lastIndexOf('}'); if (r.truncated || a < 0 || b < a) throw err('invalid_json', { text: t }); try { return JSON.parse(t.slice(a, b + 1)); } catch { try { return JSON.parse(t.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1')); } catch { throw err('invalid_json', { text: t }); } } };
  const DL = { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 120000); } };
  const SITIO = { api, espacio: SP, marca: '', clases: [], metodo: false }; SITIO.refrescar = () => ver(); SITIO.poner = d => { Object.assign(SITIO, d); }; const dom = new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true })); SITIO.listo = api('/sitio').then(async d => { await dom; SITIO.poner(d); if (!d.acceso) location.hash = '#cuenta'; }).catch(() => {});
  let hay; window.claude = { use: async n => { if (n === 'downloads') return DL; if (n === 'db') return db; if (n === 'sample') { hay ||= SAMPLE.limits().then(() => true, () => false); if (await hay) return SAMPLE; } throw err('not_available'); } };
  window.RAMAL = SITIO;
})();
