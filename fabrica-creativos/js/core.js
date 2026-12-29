/* Núcleo: utilidades, estado y guardado en el navegador (IndexedDB) */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const fmtT = t => { t = Math.max(0, t || 0); const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1).replace('.', ','); };
const fmtM = t => { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const pl = (n, w, p) => n + ' ' + (n === 1 ? w : (p || w + 's'));
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const slug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9%$]+/g, '');
const wait = ms => new Promise(r => setTimeout(r, ms));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, 5000); };

const ROLES = { g: { n: 'Ganchos', s: 'Gancho', k: 'G', c: '#ff6a3d' }, c: { n: 'Cuerpos', s: 'Cuerpo', k: 'C', c: '#8b9bff' }, k: { n: 'Cierres', s: 'Cierre', k: 'K', c: '#3ee08f' } };
const FMT = { '9x16': [1080, 1920, 'Reels y Stories'], '4x5': [1080, 1350, 'Feed'], '1x1': [1080, 1080, 'Cuadrado'], '16x9': [1920, 1080, 'Horizontal'] };
const STYLE = { fmt: '9x16', fit: 'cover', face: true, zoom: 'dinamico', cuts: true, cap: 'resaltado', capY: 60, capS: 7, mayus: false, font: 'Inter Tight', tpos: 'top', tsty: 'caja', tsize: 6.5, color: '#ff6a3d', bar: true, safe: true, lpos: 'tr', end: false, endText: '', denoise: true, sfx: true, sfxVol: 35, mvol: 14, prefix: '' };
const BRIEF = { marca: '', oferta: '', cta: '', publico: '', tono: '', prohibido: '' };

/* ---------- base de datos local ---------- */
const DB = { db: null,
  open() { return this.p ||= new Promise(res => { try { const r = indexedDB.open('fabrica-creativos', 1); r.onupgradeneeded = () => ['clients', 'projects', 'files'].forEach(n => r.result.createObjectStore(n)); r.onsuccess = () => { this.db = r.result; res(true); }; r.onerror = () => res(false); r.onblocked = () => res(false); } catch { res(false); } }); },
  async run(store, mode, fn) { if (!await this.open()) return null; return new Promise((res, rej) => { const t = this.db.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }); },
  get(s, k) { return this.run(s, 'readonly', o => o.get(k)); }, all(s) { return this.run(s, 'readonly', o => o.getAll()); },
  put(s, k, v) { return this.run(s, 'readwrite', o => o.put(v, k)); }, del(s, k) { return this.run(s, 'readwrite', o => o.delete(k)); } };

/* ---------- estado ---------- */
let clients = [], projects = [], client = null, project = null;
const rt = new Map();                       // srcId -> { file, url, img }
const results = new Map();                  // clave|formato -> { blob, name, dur }
let STY = null;                             // atajo: client.style
const newClient = name => { let old = {}; try { old = JSON.parse(localStorage.getItem('fabrica-creativos') || '{}'); } catch {} const st = { ...STYLE }; for (const k of ['fmt', 'fit', 'tpos', 'tsty', 'tsize', 'color', 'bar', 'safe', 'lpos']) if (typeof old[k] === typeof STYLE[k]) st[k] = old[k];
  return { id: uid(), name, brief: { ...BRIEF }, style: st, logo: null, music: null, musicName: '', learn: [], at: Date.now() }; };
const newProject = (clientId, name) => ({ id: uid(), clientId, name, note: '', srcs: [], clips: [], strat: null, recs: [], sel: [], chat: [], at: Date.now() });
let saveT = null;
const setSaved = s => { const e = $('#saved'); if (e) e.textContent = s; };
function touch() { setSaved('Guardando…'); clearTimeout(saveT); saveT = setTimeout(saveNow, 700); }
async function saveNow() { clearTimeout(saveT); try { if (client) await DB.put('clients', client.id, client); if (project) { project.at = Date.now(); await DB.put('projects', project.id, project); } setSaved(DB.db ? 'Guardado en este navegador' : 'Sin guardado en este navegador'); } catch { setSaved('No se pudo guardar: falta espacio'); } }
addEventListener('pagehide', () => saveNow());

/* ---------- deshacer ---------- */
const undoS = [];
const mark = () => { undoS.push(JSON.stringify(project.clips)); if (undoS.length > 60) undoS.shift(); $('#undo').disabled = false; };
function undo() { const s = undoS.pop(); if (!s) return; project.clips = JSON.parse(s); $('#undo').disabled = !undoS.length; changed(); }

const srcOf = id => project && project.srcs.find(s => s.id === id);
const clipOf = id => project && project.clips.find(c => c.id === id);
const byRole = r => project.clips.filter(c => c.role === r);
const labelOf = c => ROLES[c.role].k + (byRole(c.role).indexOf(c) + 1);

/* ---------- capacidades de Claude ---------- */
let DL = null, SAMPLE = null, IMGS = 0;
const capsReady = (async () => {
  if (!(window.claude && window.claude.use)) return;
  try { DL = await window.claude.use('downloads'); } catch {}
  try { SAMPLE = await window.claude.use('sample'); } catch {}
  if (SAMPLE) try { const l = await SAMPLE.limits(); IMGS = l.images ? l.images.maxCount : 0; } catch {}
})();
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('No se pudo cargar ' + src)); document.head.append(s); });
