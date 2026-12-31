/* Puente: hace que la Fábrica use tu servidor para la IA, la nube y las descargas. Se carga antes que todo. */
(() => {
  const ck = n => (document.cookie.split('; ').find(x => x.startsWith(n + '=')) || '').slice(n.length + 1), SP = ck('fab_space'), fuera = () => location.replace('/entrar?volver=' + encodeURIComponent(location.hash));
  if (!SP) { fuera(); throw new Error('Sin sesión'); }
  /* cada espacio tiene su propio guardado en el navegador: dos marcas en la misma compu nunca se mezclan */
  const NS = 'f' + SP + ':', io = IDBFactory.prototype.open; IDBFactory.prototype.open = function (n, ...a) { return io.call(this, NS + n, ...a); };
  for (const m of ['getItem', 'setItem', 'removeItem']) { const f = Storage.prototype[m]; Storage.prototype[m] = function (k, ...a) { return f.call(this, this === localStorage ? NS + k : k, ...a); }; }
  if (navigator.locks) { const r = navigator.locks.request.bind(navigator.locks); navigator.locks.request = (n, ...a) => r(NS + n, ...a); }
  const err = (code, o) => Object.assign(new Error(o && o.msg || code), { code, ...o });
  async function api(path, o = {}) {
    let r; try { r = await fetch('/api' + path, { method: o.body !== undefined || o.raw ? 'POST' : 'GET', ...o, headers: { 'x-fabrica': '1', 'x-espacio': SP, ...(o.body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...o.headers }, body: o.raw || (o.body !== undefined ? JSON.stringify(o.body) : undefined), credentials: 'same-origin' }); } catch (e) { throw err(e.name === 'AbortError' ? 'cancelled' : 'unavailable', { msg: 'No hay conexión con el servidor.' }); }
    if (r.ok) return o.stream ? r : r.json(); const d = await r.json().catch(() => ({})); if (r.status === 401 && d.error === 'session_expired') fuera(); if (d.error === 'otro_espacio') location.reload(); throw err(r.status >= 500 && !d.msg ? 'unavailable' : d.error || 'unavailable', { ...d, st: r.status });
  }
  /* ---------- nube ---------- */
  const enc = encodeURIComponent, rev = new Map(), docDe = path => { const [c, id] = path.split('/'), u = `/ficha/${c}/${enc(id)}`; return { get: async () => { const d = await api(u); if (c === 'fichas') rev.set(id, d.existe ? d.data.rev || '' : ''); return { exists: d.existe, id, data: () => d.data }; }, set: async data => { try { await api(u, { body: { data, ...(c === 'fichas' ? { base: rev.get(id) || '' } : {}) } }); if (c === 'fichas') rev.set(id, data.rev || ''); } catch (e) { throw e.code === 'conflicto' ? err('unavailable') : e; } }, delete: () => api(u, { method: 'DELETE' }) }; };
  const db = { doc: docDe, collection: c => ({ onSnapshot(cb, mal) { let ult = '', vivo = true, t; const ver = async () => { if (!vivo) return; clearTimeout(t); try { const L = await api('/' + c), j = JSON.stringify(L.map(x => [x.id, x.data.rev]).sort()); if (j !== ult) { ult = j; cb({ metadata: { fromCache: false, hasPendingWrites: false }, docs: L.map(x => ({ id: x.id, data: () => x.data })) }); } } catch (e) { if (e.code === 'session_expired' || e.st === 403) { vivo = false; return mal && mal(e); } } t = setTimeout(ver, document.hidden ? 120000 : 20000); }; ver(); addEventListener('focus', ver); return () => { vivo = false; clearTimeout(t); removeEventListener('focus', ver); }; } }) };
  /* ---------- inteligencia ---------- */
  const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = no; r.readAsDataURL(b); });
  async function achicar(b, q) { const i = await createImageBitmap(b), c = document.createElement('canvas'), k = Math.min(1, 1400 / Math.max(i.width, i.height)) * q; c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .74)); }
  async function fotos(L) { L = L.filter(b => b instanceof Blob); for (let q = 1; L.reduce((t, b) => t + b.size, 0) > 2.6e6 && q > .3; q *= .75) L = await Promise.all(L.map(b => achicar(b, q))); return Promise.all(L.map(async b => ({ type: 'image', source: { type: 'base64', media_type: /png|webp|gif/.test(b.type) ? b.type : 'image/jpeg', data: await b64(b) } }))); }
  async function ronda(messages, o, tools, previo) {
    let r; try { r = await api('/ia', { body: { messages, tier: o.modelTier, web: !!o.webSearch, tools }, signal: o.signal, stream: true }); } catch (e) { e.text = previo; if (['tope', 'invalid_json', 'pedido'].includes(e.code)) e.message = e.msg || e.message; throw e; }
    const rd = r.body.getReader(), D = new TextDecoder(); let buf = '', t = previo, fin = null;
    try { for (;;) { const { done, value } = await rd.read(); if (done) break; buf += D.decode(value, { stream: true }); let i; while ((i = buf.indexOf('\n\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 2); if (!l.startsWith('data: ')) continue; const d = JSON.parse(l.slice(6)); if (d.t) { t += d.t; o.onText && o.onText({ text: t }); } else if (d.end) fin = d.end; else if (d.err) throw err(d.err, { text: t }); } } } catch (e) { if (e.code && typeof e.code === 'string') throw e; throw err(o.signal && o.signal.aborted ? 'cancelled' : 'cortado', { text: t }); }
    if (!fin) throw err(o.signal && o.signal.aborted ? 'cancelled' : 'cortado', { text: t }); return { ...fin, vivo: t };
  }
  async function pedir(input, o = {}) {
    let M = typeof input === 'string' ? [{ role: 'user', content: input }] : input.map(m => ({ ...m })); if (o.images && o.images.length) { const u = M[M.length - 1]; u.content = [...await fotos(o.images), { type: 'text', text: u.content }]; }
    const tools = (o.tools || []).map(t => ({ name: t.name, description: t.description, input_schema: t.inputSchema })), src = new Map(); let texto = '', stop = '', vivo = '';
    for (let i = 0; i < 9; i++) {
      const r = await ronda(M, o, tools, vivo); stop = r.stop; const t = r.content.filter(x => x.type === 'text').map(x => { for (const c of x.citations || []) if (c.url) src.set(c.url, { url: c.url, title: c.title || c.url }); return x.text; }).join(''); texto += (texto && t ? '\n\n' : '') + t; vivo = texto ? texto + '\n\n' : '';
      if (stop !== 'tool_use') break; const R = []; for (const x of r.content) if (x.type === 'tool_use') { const T = (o.tools || []).find(t => t.name === x.name); try { if (!T) throw Error('Esa herramienta no existe.'); const v = await T.execute(x.input); R.push({ type: 'tool_result', tool_use_id: x.id, content: typeof v === 'string' ? v : JSON.stringify(v) }); } catch (e) { R.push({ type: 'tool_result', tool_use_id: x.id, is_error: true, content: String(e.message || 'error').slice(0, 500) }); } }
      M = [...M, { role: 'assistant', content: r.content }, { role: 'user', content: R }];
    }
    return { text: texto, truncated: stop === 'max_tokens', sources: [...src.values()] };
  }
  const SAMPLE = pedir; SAMPLE.limits = async () => { const d = await api('/ia'); if (!d.hay) throw err('sampling_disabled'); return { images: { maxCount: 5 }, webSearch: true, tools: true }; };
  SAMPLE.json = async (input, o) => { const r = await pedir(input, o), t = r.text, a = t.indexOf('{'), b = t.lastIndexOf('}'); if (r.truncated || a < 0 || b < a) throw err('invalid_json', { text: t }); try { return JSON.parse(t.slice(a, b + 1)); } catch { try { return JSON.parse(t.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1')); } catch { throw err('invalid_json', { text: t }); } } };
  const DL = { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 120000); } };
  let hay; window.claude = { use: async n => { if (n === 'downloads') return DL; if (n === 'db') return db; if (n === 'sample') { hay ||= SAMPLE.limits().then(() => true, () => false); if (await hay) return SAMPLE; } throw err('not_available'); } };
  window.FAB = { api, espacio: SP };
})();
