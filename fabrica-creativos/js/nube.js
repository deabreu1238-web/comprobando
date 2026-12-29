/* Nube: copia clientes, tandas, resultados y datos de la agencia en la cuenta. Los videos quedan en la compu.
   Cada ficha va comprimida y en partes: primero se suben las partes, después la cabecera que las nombra. */
const NU = { db: null, st: 'no', heads: null, busy: false, again: false, t: null, err: '', at: 0 }, PART = 180000, LOGO_MAX = 700000;
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } }, lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const syn = lsGet('fab-syn', {}); let dels = lsGet('fab-del', []); // syn: lo último que quedó igual acá y en la nube
const hash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };

/* ---------- ficha ↔ texto ---------- */
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const flow_ = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
const pack = async t => b64(await flow_(new TextEncoder().encode(t), new CompressionStream('gzip'))), unpack = async s => new TextDecoder().decode(await flow_(un64(s), new DecompressionStream('gzip')));
const logoC = new WeakMap(); async function logoOf(b) { if (!logoC.has(b)) logoC.set(b, { t: b.type, n: b.name || 'logo', d: b64(new Uint8Array(await b.arrayBuffer())) }); return logoC.get(b); }
const HEAVY = ['music', 'bg'];
/* mismo contenido, mismo texto: el orden de los campos no puede contar como un cambio */
const sortK = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
async function flatOf(k, o) {
  if (k === 'a') return sortK(o); const { at, ...x } = o;
  if (k === 'c') { for (const h of HEAVY) { delete x[h]; if (o[h]) x['_' + h] = 1; } if (o.logo) delete x._logo; x.logo = null; if (o.logo instanceof Blob) o.logo.size <= LOGO_MAX ? x.logo = await logoOf(o.logo) : x._logo = 1; }
  else x.srcs = (x.srcs || []).map(({ state, ...s }) => s); return sortK(x); // el estado depende de si el video está en esta compu
}
function unflat(k, d, at, old) {
  if (k === 'a') return d; const o = { ...d, at };
  if (k === 'c') { o.logo = d.logo ? new File([un64(d.logo.d)], d.logo.n, { type: d.logo.t }) : d._logo && old && old.logo || null; if (o.logo && d.logo) logoC.set(o.logo, d.logo); for (const h of HEAVY) { o[h] = d['_' + h] && old && old[h] || null; if (o[h]) delete o['_' + h]; } if (o.logo) delete o._logo; } // si el archivo está en otra compu, la marca _x queda para no darlo por borrado
  else { o.srcs = o.srcs.map(s => ({ ...s, state: 'listo' })); } return o;
}
const keysOf = d => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, hash(JSON.stringify(v) || '')]));
const setSyn = (id, v) => { if (v) syn[id] = v; else delete syn[id]; lsSet('fab-syn', syn); };

/* ---------- qué hay acá ---------- */
const emptyCli = c => c.name === 'Mi primer cliente' && !Object.values(c.brief || {}).some(Boolean) && !c.logo && !(c.learn || []).length && !(c.dna && (c.dna.src.length || c.dna.prods.length || c.dna.res)) && projects.filter(p => p.clientId === c.id).every(p => !p.srcs.length && !p.plan && !(p.imgs || []).length);
const agOf = () => { const { at, ...a } = agency(); return a; };
function localItems() { const L = [], A = agOf(); for (const c of clients) if (!emptyCli(c)) { L.push(['c', c.id, c]); for (const p of projects) if (p.clientId === c.id) L.push(['p', p.id, p]); } if (Object.values(A).some(Boolean)) L.push(['a', 'agencia', A]); return L; }

/* ---------- subir y bajar ---------- */
const refF = id => NU.db.doc('fichas/' + id), refP = (id, rev, i) => NU.db.doc('partes/' + id + '~' + rev + '~' + i);
async function net(f) { try { return await f(); } catch (e) { if (!e || e.code !== 'unavailable') throw e; await wait(800 + Math.random() * 1500); return f(); } }
async function push(k, id, o, d, h, old) {
  const rev = uid(), z = await pack(JSON.stringify(d)), n = Math.ceil(z.length / PART); for (let i = 0; i < n; i++) await net(() => refP(id, rev, i).set({ d: z.slice(i * PART, (i + 1) * PART) }));
  const now = await net(() => refF(id).get()), cur = now.exists ? now.data() : null; if ((cur && cur.rev || '') !== (old && old.rev || '')) { for (let i = 0; i < n; i++) refP(id, rev, i).delete().catch(() => {}); NU.heads.set(id, cur); NU.again = true; return; } // otra compu guardó recién: se vuelve a comparar
  const hd = { k, rev, n, h, at: o.at || Date.now() }; await net(() => refF(id).set(hd)); NU.heads.set(id, hd); setSyn(id, { rev, h, f: k === 'c' ? keysOf(d) : undefined }); if (old && old.rev) for (let i = 0; i < (old.n || 0); i++) refP(id, old.rev, i).delete().catch(() => {});
}
async function pull(id, hd) {
  for (let t = 0; t < 3; t++) { const S = await Promise.all(Array.from({ length: hd.n }, (_, i) => net(() => refP(id, hd.rev, i).get()))); if (S.every(s => s.exists)) return { hd, d: JSON.parse(await unpack(S.map(s => s.data().d).join(''))) }; const x = await net(() => refF(id).get()); if (!x.exists || x.data().del) return null; hd = x.data(); await wait(400); } throw { code: 'unavailable' };
}
const rawDel = (s, k) => DB.run(s, 'readwrite', o => o.delete(k)).catch(() => {}), rawPut = (s, k, v) => DB.run(s, 'readwrite', o => o.put(v, k)).catch(() => {});
/* pone en memoria y en el navegador lo que llegó de la nube */
async function apply(k, id, o) {
  if (k === 'a') { lsSet('fab-ag', o); return; } const L = k === 'c' ? clients : projects, i = L.findIndex(x => x.id === id); if (i < 0) L.push(o); else if (k === 'c') { for (const f in L[i]) if (!(f in o)) delete L[i][f]; Object.assign(L[i], o); } else L[i] = o; await rawPut(k === 'c' ? 'clients' : 'projects', id, k === 'c' && i >= 0 ? L[i] : o);
}
const union = (a, b, key) => { const M = new Map((a || []).map(x => [key(x), x])); for (const x of b || []) { const q = key(x), y = M.get(q); if (!y || x && x.h && y.h && x.h.length > y.h.length) M.set(q, x); } return [...M.values()]; }, idK = x => x && typeof x === 'object' ? x.id || x.k || x.t || JSON.stringify(x) : x;
/* el mismo cliente cambió en dos compus: se junta dato por dato y, si es el mismo dato, queda el de esta */
function mergeCli(mine, theirs, base) { const out = { ...theirs }, B = base || {}; for (const k in mine) { const a = JSON.stringify(mine[k]), b = JSON.stringify(theirs[k]); if (a === b || a === undefined) continue; if (!(k in theirs) || hash(b) === B[k]) out[k] = mine[k]; else if (hash(a) === B[k]) continue; else if (Array.isArray(mine[k]) && Array.isArray(theirs[k])) out[k] = union(mine[k], theirs[k], idK); else if (mine[k] && theirs[k] && typeof mine[k] === 'object') { out[k] = { ...theirs[k] }; for (const q in mine[k]) { const v = mine[k][q]; if (Array.isArray(v) && Array.isArray(theirs[k][q])) out[k][q] = union(v, theirs[k][q], idK); else if (has(v) || !(q in theirs[k])) out[k][q] = v; } } else if (mine[k] != null) out[k] = mine[k]; } return out; }

/* ---------- comparar y poner al día ---------- */
const nuFree = () => !(job || exporting || loading || queue || document.querySelector('dialog[open]'));
async function syncAll() {
  if (!NU.db || !NU.heads || READONLY) return; if (NU.busy) { NU.again = true; return; } NU.busy = true; let news = 0, reopen = false, wait_ = false; const keep = [], was = project, wasC = client;
  try {
    for (const id of dels.slice()) { const x = await net(() => refF(id).get()), r = x.exists && x.data(), s = syn[id]; if (r && !r.del && (!s || r.rev === s.rev)) { const hd = { k: r.k, rev: uid(), del: 1, n: 0, at: Date.now() }; await net(() => refF(id).set(hd)); NU.heads.set(id, hd); for (let i = 0; i < (r.n || 0); i++) refP(id, r.rev, i).delete().catch(() => {}); } dels = dels.filter(x => x !== id); lsSet('fab-del', dels); setSyn(id); }
    const L = new Map(localItems().map(x => [x[1], x])), ids = [...new Set([...L.keys(), ...NU.heads.keys()])], ord = id => ({ a: 0, c: 1, p: 2 })[(L.get(id) || [])[0] || (NU.heads.get(id) || {}).k]; ids.sort((a, b) => ord(a) - ord(b));
    let i = 0; for (const id of ids) {
      if (dels.includes(id)) continue; let r = NU.heads.get(id); const s = syn[id], l = L.get(id); if (l && l[0] !== 'a' && !(l[0] === 'c' ? clients : projects).includes(l[2])) continue;
      if (!l) { if (!r || r.del) continue; const g = await pull(id, r); if (!g) continue; await apply(r.k, id, unflat(r.k, g.d, g.hd.at)); setSyn(id, { rev: g.hd.rev, h: g.hd.h, f: r.k === 'c' ? keysOf(g.d) : undefined }); news++; continue; }
      const [k, , o] = l, d = await flatOf(k, o), h = hash(JSON.stringify(d)), dirty = !s || s.h !== h; if (r && s && r.rev !== s.rev) { const x = await net(() => refF(id).get()); r = x.exists ? x.data() : null; NU.heads.set(id, r); } const moved = r && (!s || r.rev !== s.rev);
      if (r && !r.del && r.h === h) { if (moved || dirty) setSyn(id, { rev: r.rev, h, f: k === 'c' ? keysOf(d) : undefined }); continue; }
      if (!moved) { if (dirty) { nuSay('Subiendo a la nube ' + (++i) + '…'); await push(k, id, o, d, h, r); } continue; }
      const open = o === project || o === client || k === 'a'; if (open && !nuFree()) { wait_ = true; continue; } // no se cambia nada debajo de un trabajo en curso
      if (r.del) { const kids = k === 'c' && projects.filter(p => p.clientId === id); let busyKid = false; if (kids) for (const p of kids) { const q = syn[p.id]; if (!q || q.h !== hash(JSON.stringify(await flatOf('p', p)))) busyKid = true; } if (dirty || busyKid) { await push(k, id, o, d, h, r); continue; }
        if (k === 'c') { clients = clients.filter(x => x !== o); projects = projects.filter(p => p.clientId !== id); for (const p of kids) { rawDel('projects', p.id); setSyn(p.id); } if (kids.includes(project)) reopen = true; await rawDel('clients', id); } else if (k === 'p') { projects = projects.filter(x => x !== o); await rawDel('projects', id); } setSyn(id); if (open) reopen = true; news++; continue; }
      const g = await pull(id, r); if (!g) { NU.again = true; continue; } const base = { rev: g.hd.rev, h: g.hd.h, f: k === 'c' ? keysOf(g.d) : undefined };
      if (dirty) { const now = await flatOf(k, k === 'a' ? agOf() : o); if (k === 'p') { const c2 = { ...unflat('p', g.d, g.hd.at), id: uid(), name: g.d.name + ' (otra compu)' }; projects.push(c2); await rawPut('projects', c2.id, c2); setSyn(id, base); keep.push(o.name); NU.again = true; continue; } // dos versiones de la misma tanda: quedan las dos
        const m = mergeCli(now, g.d, s && s.f); await apply(k, id, unflat(k, m, Date.now(), o)); setSyn(id, base); NU.again = true; if (open) reopen = true; continue; }
      if (hash(JSON.stringify(await flatOf(k, k === 'a' ? agOf() : o))) !== h) { NU.again = true; continue; } // cambió mientras bajaba
      await apply(k, id, unflat(k, g.d, g.hd.at, o)); setSyn(id, base); news++; if (open) reopen = true;
    }
    if (news && clients.length > 1) for (const c of clients.filter(emptyCli)) { if (clients.length < 2 || c === client && !nuFree()) continue; clients = clients.filter(x => x !== c); for (const p of projects.filter(p => p.clientId === c.id)) rawDel('projects', p.id); projects = projects.filter(p => p.clientId !== c.id); rawDel('clients', c.id); if (c === client) reopen = true; }
    if (!clients.length) clients.push(newClient('Mi primer cliente'));
    if (reopen) { const v = view, cl = clients.find(c => c.id === wasC.id); let p = projects.find(p => p.id === was.id && clients.some(c => c.id === p.clientId)) || projects.filter(p => cl ? p.clientId === cl.id : clients.some(c => c.id === p.clientId)).sort((a, b) => b.at - a.at)[0]; if (!p) p = addProject(cl || clients[0]); await openProject(p); if (p.id === was.id) go(v); }
    else if (news) { paintWho(); paintNav(); if (['inicio', 'biblioteca', 'agentes'].includes(view)) paint(); }
    if (news) toast('Traje de la nube ' + pl(news, 'cambio') + '. Los videos no viajan: si falta uno, volvé a subirlo y se engancha solo.'); if (keep.length) toast('"' + keep[0] + '" cambió en dos compus. Dejé las dos versiones: la de la otra compu dice "(otra compu)".');
    NU.st = 'ok'; NU.at = Date.now(); NU.err = '';
  } catch (e) { const c = e && e.code; NU.st = 'mal'; NU.err = c === 'quota_exceeded' ? 'La nube está llena. Borrá tandas viejas.' : ['revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(c) ? 'Se cortó el acceso a la nube. Recargá la página.' : 'Sin conexión con la nube. Se reintenta solo.'; if (!c) console.warn('nube', e); if (c !== 'quota_exceeded') nuKick(30000); }
  NU.busy = false; if (NU.next) { NU.heads = NU.next; NU.next = null; } setSaved(); if (NU.again || wait_) { const w = wait_ && !NU.again; NU.again = false; nuKick(w ? 6000 : 300); }
}
function nuKick(ms = 3500) { if (!NU.db || READONLY) return; clearTimeout(NU.t); NU.t = setTimeout(syncAll, ms); }
const nuSay = s => { const e = $('#saved span'); if (e) e.textContent = s; };
function nuDel(id) { dels = [...dels, id].slice(-500); lsSet('fab-del', dels); nuKick(500); }
const nuText = () => NU.st === 'ok' ? 'Guardado en la nube' : NU.st === 'mal' ? NU.err : NU.st === 'va' ? 'Conectando con la nube…' : DB.db ? 'Guardado en este navegador' : 'Sin guardado en este navegador';
async function nuStart() {
  if (READONLY || !DB.db || !(window.claude && window.claude.use) || typeof CompressionStream === 'undefined') return; NU.st = 'va'; setSaved(); let db = null; try { db = await window.claude.use('db'); } catch {} if (!db) { NU.st = 'no'; return setSaved(); } NU.db = db;
  const slow = setTimeout(() => { if (!NU.heads) { NU.st = 'mal'; NU.err = 'La nube no contesta. Tu trabajo queda en este navegador y se sube cuando vuelva.'; setSaved(); } }, 12000);
  db.collection('fichas').onSnapshot(s => { if (s.metadata.fromCache || s.metadata.hasPendingWrites) return; clearTimeout(slow); const M = new Map(s.docs.map(d => [d.id, d.data()])); if (NU.busy) { NU.again = true; NU.next = M; return; } NU.heads = M; nuKick(NU.at ? 400 : 50); }, () => { clearTimeout(slow); NU.st = 'mal'; NU.err = 'Se cortó el acceso a la nube. Tu trabajo queda en este navegador.'; setSaved(); });
}
function nuDlg() {
  const n = clients.filter(c => !emptyCli(c)).length, mis = projects.flatMap(p => p.srcs).filter(s => /^falta/.test(s.state || '')).length;
  dialog(`<h2>${NU.st === 'ok' ? 'Todo guardado en tu nube' : NU.st === 'no' ? 'Guardado en este navegador' : esc(nuText())}</h2><p>${NU.st === 'no' ? 'Acá no hay acceso a la nube. Abrí la Fábrica desde el link de Claude para que tus datos te sigan a cualquier compu.' : `${pl(n, 'cliente')} con sus tandas, guiones, ángulos y resultados. Abrí el mismo link en otra compu, con tu cuenta, y aparece todo.`}</p>${NU.at ? `<p class="hint">Última vez al día: ${new Date(NU.at).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })}.</p>` : ''}<p class="hint">Los videos, la música y las fotos de fondo quedan en la compu donde los subiste, porque pesan demasiado.${mis ? ` En esta faltan ${pl(mis, 'archivo')}: volvé a subirlos en Material y se enganchan solos.` : ''}</p><div class="tb">${NU.db ? '<button class="btn pri" value="ya">Sincronizar ahora</button>' : ''}<button class="btn" value="no">Cerrar</button></div>`, v => { if (v === 'ya') saveNow().then(() => nuKick(50)); });
}
$('#saved').onclick = nuDlg; addEventListener('online', () => nuKick(500));
