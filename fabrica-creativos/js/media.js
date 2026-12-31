/* Medios: carga, audio, voz a texto palabra por palabra, caras */
const MB = window.Mediabunny;
const pool = $('#pool');
/* teléfonos y tablets: poca memoria por página. Un solo modelo de voz, audio de a pedazos y soltar todo entre pasos */
const LITE = /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
const hosted = /^https?:/.test(location.protocol);
const BASE = new URL('./', location.href).href;
const once = (el, ev, ms) => new Promise(r => { let d = 0; const f = () => { if (d) return; d = 1; el.removeEventListener(ev, f); r(); }; el.addEventListener(ev, f); setTimeout(f, ms); });
const isVid = f => /^video\//.test(f.type) || /\.(mp4|mov|webm|m4v|mkv)$/i.test(f.name), isImg = f => /^image\/(png|jpe?g|webp)$/.test(f.type);
const mkVideo = (url, muted) => { const v = document.createElement('video'); v.preload = 'auto'; v.playsInline = true; v.muted = !!muted; v.src = url; pool.appendChild(v); return v; };
async function seekTo(v, t) { if (v.readyState < 1) await once(v, 'loadedmetadata', 9000); if (Math.abs(v.currentTime - t) > .008) { const p = once(v, 'seeked', 5000); v.currentTime = t; await p; } if (v.readyState < 2) await once(v, 'loadeddata', 4000); }

const dropEye = src => { const r = rt.get(src.id), v = r && r.eye; if (!v) return; r.eye = null; v.removeAttribute('src'); v.load(); v.remove(); };
/* un video aparte por fuente, solo para mirar cuadros (miniaturas, caras, exportación de respaldo) */
async function eye(src) { const r = rt.get(src.id); if (!r) return null; if (r.eye) return r.eye; const v = mkVideo(r.url, true); await seekTo(v, 0); return r.eye = v; }
const lockQ = new Map(); // un cuadro a la vez por fuente
const withEye = (src, fn) => { const p = (lockQ.get(src.id) || Promise.resolve()).then(async () => { const v = await eye(src); return v ? fn(v) : null; }).catch(() => null); lockQ.set(src.id, p); return p; };
function shot(el, w, h, H = 150) { const c = document.createElement('canvas'); c.height = H; c.width = Math.max(1, Math.round(H * w / h)); c.getContext('2d').drawImage(el, 0, 0, c.width, c.height); return c; }
const thumbAt = (src, t) => src.img ? Promise.resolve(src.thumb) : withEye(src, async v => { await seekTo(v, clamp(t, 0, src.dur - .05)); return shot(v, v.videoWidth, v.videoHeight).toDataURL('image/jpeg', .7); });

function mount(src, file) { const url = URL.createObjectURL(file), r = { file, url }; rt.set(src.id, r); if (src.img) { r.img = new Image(); r.img.src = url; } return r; }
function unmount(id) { const r = rt.get(id); if (!r) return; [r.eye, ...(r.els || [])].forEach(v => v && v.remove()); if (r.input) try { r.input.dispose(); } catch {} setTimeout(() => URL.revokeObjectURL(r.url), 2000); rt.delete(id); }
async function addSource(file, kind) {
  const P = project, src = { id: uid(), name: file.name, size: file.size, kind, img: isImg(file), dur: 0, w: 0, h: 0, thumb: '', words: null, phr: [], faces: [], state: 'cargando' };
  const r = mount(src, file);
  try {
    if (src.img) { await r.img.decode(); src.w = r.img.naturalWidth; src.h = r.img.naturalHeight; src.dur = 5; src.thumb = shot(r.img, src.w, src.h).toDataURL('image/jpeg', .7); }
    else { const v = await eye(src); if (!v.videoWidth) throw 0; src.w = v.videoWidth; src.h = v.videoHeight; let d = v.duration; if (!isFinite(d)) { v.currentTime = 1e7; await once(v, 'seeked', 6000); d = v.duration; } if (!isFinite(d) || !d) throw 0; src.dur = d; src.thumb = await thumbAt(src, d * .3); }
  } catch { unmount(src.id); toast('No pude leer "' + file.name + '". Exportalo en MP4 (H.264) desde el celu o CapCut y probá de nuevo.'); return null; }
  src.state = 'listo'; if (kind === 'ref') return src; P.srcs.push(src);
  putFile(src.id, file);
  touch(); return src;
}

/* ---------- lectura con WebCodecs ---------- */
async function tracks(src) {
  const r = rt.get(src.id); if (r.tr) return r.tr;
  return r.tr = (async () => { try { r.input = new MB.Input({ source: new MB.BlobSource(r.file), formats: MB.ALL_FORMATS }); const v = await r.input.getPrimaryVideoTrack(), a = await r.input.getPrimaryAudioTrack();
    return { v: v && await v.canDecode() ? v : null, a: a && await a.canDecode() ? a : null, raw: a && /^(aac|mp3)$/.test(a.codec) ? a : null, silent: !a }; } catch { return { v: null, a: null, raw: null, silent: false }; } })();
}
/* audio en tramos de unos 20 s. Si el navegador no trae decodificador de audio (iPhone con iOS viejo), arma cada tramo como archivo suelto: nunca entra el video entero en memoria */
const ADTS = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
async function packBuf(ps, conf, aac) {
  let fi = 0, ch = 0; if (aac) { const d = conf.description && new Uint8Array(conf.description.buffer || conf.description, conf.description.byteOffset || 0); fi = d && d.length > 1 ? (d[0] & 7) << 1 | d[1] >> 7 : ADTS.indexOf(conf.sampleRate); ch = d && d.length > 1 ? d[1] >> 3 & 15 : conf.numberOfChannels; if (!ADTS[fi]) throw new Error('No pude leer el audio de este video.'); }
  const H = aac ? 7 : 0, u = new Uint8Array(ps.reduce((n, p) => n + p.data.length + H, 0)); let o = 0;
  for (const p of ps) { if (aac) { const L = p.data.length + 7; u.set([255, 241, 64 | fi << 2 | ch >> 2, (ch & 3) << 6 | L >> 11, L >> 3 & 255, (L & 7) << 5 | 31, 252], o); } u.set(p.data, o + H); o += p.data.length + H; }
  return new OfflineAudioContext(1, 1, 48000).decodeAudioData(u.buffer);
}
async function* pieces(t, a, b) {
  const conf = await t.getDecoderConfig(), S = new MB.EncodedPacketSink(t), aac = t.codec === 'aac', dur = l => l.reduce((n, p) => n + p.duration, 0); let pre = [], L = [];
  const out = async () => { const B = await packBuf([...pre, ...L], conf, aac), miss = Math.max(0, dur(pre) + dur(L) - B.duration), k = dur(pre) - miss, cut = Math.max(0, Math.round(k * 48000)), n = B.length - cut, at = L[0].timestamp + Math.max(0, -k); pre = L.slice(-3); L = []; if (n <= 0) return null;
    const c = new AudioBuffer({ length: n, numberOfChannels: B.numberOfChannels, sampleRate: 48000 }); for (let i = 0; i < B.numberOfChannels; i++) c.copyToChannel(B.getChannelData(i).subarray(cut), i); return { buffer: c, timestamp: at, duration: c.duration }; };
  const first = await S.getPacket(Math.max(0, a - .15)) || await S.getFirstPacket(); if (!first) return;
  for await (const p of S.packets(first)) { if (p.timestamp >= b) break; L.push(p); if (dur(L) >= 20) { const x = await out(); if (x) yield x; } } if (L.length) { const x = await out(); if (x) yield x; }
}
const audioOf = (t, a = 0, b = Infinity) => t.a ? new MB.AudioBufferSink(t.a).buffers(Math.max(0, a - .1), b) : pieces(t.raw, a, b);
async function fullAudio(src, rate) { const r = rt.get(src.id), k = 'pcm' + rate; if (r[k]) return r[k]; if (LITE && r.file.size > 12e7) throw new Error('el teléfono no puede abrir el audio de este video sin quedarse sin memoria. Cargalo desde la compu'); const b = await new OfflineAudioContext(1, rate, rate).decodeAudioData(await r.file.arrayBuffer()); const o = new Float32Array(b.length); for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) o[i] += d[i] / b.numberOfChannels; } return r[k] = o; }
async function pcm16(src, onP) {
  const t = await tracks(src); if (t.silent) return new Float32Array(0); if (!t.a && !t.raw) return fullAudio(src, 16000);
  const out = new Float32Array(Math.ceil((src.dur + 1) * 16000)); let n = 0;
  for await (const { buffer: b, timestamp } of audioOf(t)) {
    const R = b.sampleRate / 16000, L = Math.floor(b.length / R), at = Math.round(timestamp * 16000), ch = Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i));
    for (let i = 0; i < L; i++) { const p = at + i; if (p < 0 || p >= out.length) continue; const x0 = Math.floor(i * R), x1 = Math.max(x0 + 1, Math.floor((i + 1) * R)); let s = 0; for (const c of ch) for (let x = x0; x < x1; x++) s += c[x]; out[p] = s / ch.length / (x1 - x0); }
    n = Math.max(n, at + L); if (onP) onP(timestamp / src.dur);
  }
  return out.subarray(0, Math.min(n, out.length));
}
/* tramo de voz a 48 kHz mono, con limpieza de ruido opcional */
const segCache = new Map(); let RN = null;
const loadRN = () => RN ||= import(hosted ? BASE + 'lib/rnnoise.js' : 'https://cdn.jsdelivr.net/npm/@shiguredo/rnnoise-wasm@2025.1.5/dist/rnnoise.js').then(m => m.Rnnoise.load()).catch(() => null);
async function segAudio(src, a, b, clean) {
  const key = [src.id, a.toFixed(3), b.toFixed(3), clean].join('|'); if (segCache.has(key)) return segCache.get(key);
  const pre = clean ? Math.min(.5, a) : 0, A = a - pre, len = Math.max(1, Math.round((b - A) * 48000)); let o = new Float32Array(len);
  const t = await tracks(src);
  if (t.a || t.raw) {
    const cx = new OfflineAudioContext(1, len, 48000);
    for await (const { buffer, timestamp, duration } of audioOf(t, A, b)) { const w = timestamp - A; if (w + duration <= 0) continue; const s = cx.createBufferSource(); s.buffer = buffer; s.connect(cx.destination); w >= 0 ? s.start(w) : s.start(0, -w); }
    o = (await cx.startRendering()).getChannelData(0).slice();
  } else if (!t.silent) { try { const f = await fullAudio(src, 48000); o.set(f.subarray(Math.round(A * 48000), Math.round(A * 48000) + len)); } catch {} }
  if (clean) { const R = await loadRN(); if (R) { const d = R.createDenoiseState(), F = R.frameSize, fr = new Float32Array(F); for (let i = 0; i < len; i += F) { fr.fill(0); fr.set(o.subarray(i, Math.min(len, i + F))); for (let j = 0; j < F; j++) fr[j] *= 32768; d.processFrame(fr); for (let j = 0; j < F && i + j < len; j++) o[i + j] = fr[j] / 32768; } d.destroy(); } }
  o = o.subarray(Math.round(pre * 48000)); if (segCache.size > (LITE ? 40 : 300)) segCache.clear(); segCache.set(key, o); return o;
}

/* ---------- detección de voz ---------- */
function vad(pcm) {
  const FL = 320, n = Math.floor(pcm.length / FL), en = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * FL; j < (i + 1) * FL; j++) s += pcm[j] * pcm[j]; en[i] = 10 * Math.log10(s / FL + 1e-10); }
  if (!n) return { reg: [], en };
  const so = Float32Array.from(en).sort(), pc = q => so[Math.min(n - 1, Math.floor(q * n))], noise = pc(.1), loud = pc(.95), thr = Math.max(-62, noise + Math.max(6, (loud - noise) * .3)), reg = [];
  for (let i = 0; i < n;) { if (en[i] <= thr) { i++; continue; } let j = i; while (j < n && en[j] > thr) j++; const l = reg[reg.length - 1]; if (l && i - l[1] < 10) l[1] = j; else reg.push([i, j]); i = j; }
  return { reg: reg.filter(r => r[1] - r[0] >= 5).map(r => [r[0] * .02, r[1] * .02]), en };
}
function windows(reg, en, total) {
  const out = []; let cur = null;
  for (const [a, b] of reg) { if (!cur) cur = [Math.max(0, a - .25), b]; else if (b + .25 - cur[0] <= 27) cur[1] = b; else { out.push([cur[0], Math.min(total, cur[1] + .3)]); cur = [Math.max(0, a - .25), b]; } }
  if (cur) out.push([cur[0], Math.min(total, cur[1] + .3)]);
  const fin = []; for (let [a, b] of out) { while (b - a > 28.5) { const lo = Math.floor((a + 18) / .02), hi = Math.floor((a + 27) / .02); let k = lo; for (let x = lo; x < hi; x++) if (en[x] < en[k]) k = x; fin.push([a, k * .02]); a = k * .02; } fin.push([a, b]); } return fin;
}

/* ---------- voz a texto (Whisper en workers) ---------- */
const WORKER = `let asr=null;const post=m=>self.postMessage(m);
self.onmessage=async e=>{const m=e.data;try{
 if(m.type==='load'){const T=await import(m.lib);const{pipeline,env}=T;env.allowLocalModels=false;
  if(m.hosted){env.useBrowserCache=false;env.useCustomCache=true;let got=0;
   const MAP={'onnx/encoder_model_quantized.onnx':['modelo/onnx/encoder.wasm'],'onnx/decoder_model_merged_quantized.onnx':['modelo/onnx/decoder.part0.wasm','modelo/onnx/decoder.part1.wasm']};
   env.customCache={async match(key){const u=typeof key==='string'?key:key.url;const mm=u.match(/\\/resolve\\/[^/]+\\/(.+)$/);if(!mm)return;const L=MAP[mm[1]]||['modelo/'+mm[1]];let k=0,rd=null;const next=async()=>{const r=await fetch(m.base+L[k++]);if(!r.ok)throw new Error('No pude bajar el modelo de voz ('+r.status+'). Recargá la página.');rd=r.body.getReader();};await next();
    return new Response(new ReadableStream({async pull(c){for(;;){const{done,value}=await rd.read();if(!done){got+=value.length;post({type:'dl',got});c.enqueue(value);return;}if(k>=L.length){c.close();return;}await next();}}}));},async put(){}};
   env.backends.onnx.wasm.wasmPaths={mjs:m.base+'ort/ort.mjs.js',wasm:m.base+'ort/ort.wasm'};}
  env.backends.onnx.wasm.numThreads=1;const F={};
  asr=await pipeline('automatic-speech-recognition','onnx-community/whisper-base_timestamped',{session_options:m.lite?{enableCpuMemArena:false,enableMemPattern:false}:{},dtype:{encoder_model:'q8',decoder_model_merged:'q8'},device:'wasm',progress_callback:m.hosted?undefined:d=>{if(d.status==='progress'){F[d.file]=d.loaded;post({type:'dl',got:Object.values(F).reduce((a,b)=>a+b,0)});}}});
  post({type:'ok'});}
 if(m.type==='asr'){const o=await asr(m.pcm,{language:'spanish',task:'transcribe',return_timestamps:'word'});post({type:'asr',id:m.id,chunks:o.chunks||[]});}
}catch(err){post({type:'err',id:m.id,msg:String(err&&err.message||err)});}};`;
const CDN_T = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js';
const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 8, NW = LITE ? 1 : cores >= 8 && mem >= 8 ? 3 : cores >= 4 && mem >= 4 ? 2 : 1;
let workers = []; let seqW = 0;
function spawn(onDl) {
  const w = { pend: new Map(), w: new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })), { type: 'module' }) };
  w.ready = new Promise((res, rej) => { w.no = rej; w.w.onmessage = ({ data: m }) => { if (m.type === 'dl') onDl && onDl(m.got); else if (m.type === 'ok') res(w); else if (m.type === 'err' && m.id == null) rej(new Error(m.msg)); else { const p = w.pend.get(m.id); w.pend.delete(m.id); if (p) m.type === 'err' ? p[1](new Error(m.msg)) : p[0](m.chunks); } }; w.w.onerror = e => rej(new Error(e.message || 'No se pudo iniciar la transcripción')); });
  w.asr = pcm => new Promise((res, rej) => { const id = ++seqW; w.pend.set(id, [res, rej]); w.w.postMessage({ type: 'asr', id, pcm }, [pcm.buffer]); });
  w.w.postMessage({ type: 'load', hosted, lite: LITE, base: BASE, lib: hosted ? BASE + 'lib/transformers.js' : CDN_T });
  return w;
}
let trStop = null;
function stopTr() { if (!trStop) return; trStop.stop = true; workers.forEach(w => { w.pend.forEach(p => p[1]({ code: 'cancelled' })); w.w.terminate(); if (w.no) w.no({ code: 'cancelled' }); }); workers = []; }
const freeW = () => { workers.forEach(w => w.w.terminate()); workers = []; };
/* marca en el navegador: si la página se cerró a mitad de una transcripción, al volver no arranca sola (se cerraría otra vez en bucle) */
const trN = n => { try { if (n == null) return +localStorage.getItem('fab-trn') || 0; localStorage.setItem('fab-trn', n); } catch {} return 0; }; const trMark = id => { try { id ? localStorage.setItem('fab-tr', id) : localStorage.removeItem('fab-tr'); } catch {} }; let trDied = ''; try { trDied = localStorage.getItem('fab-tr') || ''; } catch {} addEventListener('pagehide', () => trMark());
async function transcribe(src, report) {
  trMark(src.id); let lock = null; if (LITE) { dropEye(src); try { lock = navigator.wakeLock && await navigator.wakeLock.request('screen'); } catch {} }
  const ctl = trStop = { stop: false }, halt = () => { if (ctl.stop) throw { code: 'cancelled' }; };
  try { await transcribe_(src, report, halt); halt(); } catch (e) { if (ctl.stop) throw { code: 'cancelled' }; throw e; } finally { if (trStop === ctl) trStop = null; trMark(); if (lock) lock.release().catch(() => {}); if (LITE && !project.srcs.some(s => s !== src && s.kind !== 'apoyo' && !s.words && rt.has(s.id) && !s.fail)) freeW(); }
}
async function transcribe_(src, report, halt) {
  report('Leyendo el audio', 0); const pcm = await pcm16(src, p => { halt(); report('Leyendo el audio', p * .08); }); halt();
  const total = pcm.length / 16000, { reg, en } = vad(pcm), wins = windows(reg, en, total);
  if (!wins.length) { delete src.part; src.words = []; src.phr = []; src.state = 'sin voz'; return; }
  // lo ya transcripto queda guardado tramo por tramo: si se corta, sigue desde ahí
  const kept = src.part && src.part.n === wins.length ? src.part.got : {}; src.part = { n: wins.length, got: kept };
  const left = wins.map((w, i) => [i, w]).filter(([i]) => !kept[i]);
  if (left.length && !workers.length) { const w = spawn(g => report('Bajando el modelo de voz (solo la primera vez)', .08, Math.min(80, Math.round(g / 1e6)) + ' de 80 MB')); workers.push(w); try { await w.ready; } catch (e) { workers = []; throw e; } }
  while (workers.length < Math.min(NW, left.length)) { const w = spawn(); w.ready.catch(() => { workers = workers.filter(x => x !== w); }); workers.push(w); }
  const todo = left, got = wins.map((w, i) => kept[i]), all = wins.reduce((s, w) => s + w[1] - w[0], 0); let done = wins.reduce((s, w, i) => s + (kept[i] ? w[1] - w[0] : 0), 0); const d0 = done, t0 = performance.now();
  report('Transcribiendo', .1);
  // un tramo puede salir mal: el modelo se queda repitiendo o marca todas las palabras juntas al final. Se parte en el silencio más hondo y se escucha de nuevo
  const hear = async (w, a, b, deep) => {
    halt(); const cut = () => pcm.slice(Math.floor(a * 16000), Math.floor(b * 16000)); let ch; try { ch = await w.asr(cut()); } catch (e) { halt(); ch = await w.asr(cut()); }
    const L = ch.map(c => ({ t: String(c.text).trim(), s: a + (c.timestamp[0] ?? 0), e: a + (c.timestamp[1] ?? c.timestamp[0] ?? 0), lim: b })).filter(x => x.t), voz = reg.map(([x, y]) => [Math.max(a, x), Math.min(b, y)]).filter(([x, y]) => y > x), hay = voz.reduce((n, [x, y]) => n + y - x, 0);
    const loop = L.length > 24 && new Set(L.map(x => norm(x.t))).size / L.length < .3, roto = L.length > 3 && L.filter(x => x.s >= b - .02 || x.e - x.s < .01).length > L.length * .4, mudo = hay > 4 && L.length < hay * .5;
    if (!loop && !roto && !mudo) return L;
    if (deep < 2 && b - a > 5) { const lo = Math.floor((a + (b - a) * .3) / .02), hi = Math.min(en.length, Math.floor((a + (b - a) * .7) / .02)); let k = lo, best = 1e9; for (let x = lo; x < hi; x++) { let q = 0; for (let y = -6; y <= 6; y++) q += en[x + y] ?? -60; if (q < best) { best = q; k = x; } } const m = k * .02; return [...await hear(w, a, m, deep + 1), ...await hear(w, m, b, deep + 1)]; }
    if (loop) return []; if (!roto) return L;
    // último recurso: las palabras están bien pero sin tiempos; se reparten sobre donde hay voz
    const all = L.reduce((n, x) => n + x.t.length + 1, 0), pos = f => { let r = f * hay; for (const [x, y] of voz) { if (r <= y - x) return x + r; r -= y - x; } return b; }; let n = 0; return L.map(x => { const s = pos(n / all); n += x.t.length + 1; return { ...x, s, e: Math.max(s + .06, pos(n / all)) }; });
  };
  const work = async w => { try { await w.ready; } catch { return; } while (todo.length) { halt(); const [i, [a, b]] = todo.shift(); got[i] = await hear(w, a, b, 0); kept[i] = got[i]; if (src.kind !== 'ref') touch(); done += b - a; const el = (performance.now() - t0) / 1000; report('Transcribiendo', .1 + .9 * done / all, done < all ? 'faltan unos ' + fmtM(el / (done - d0) * (all - done)) : ''); } };
  if (left.length) await Promise.all(workers.map(work)); halt(); if (todo.length) throw new Error('se cortó antes de terminar. Tocá "Armar los anuncios" para reintentar');
  src.words = tidy(got.flat().filter(Boolean), reg); src.phr = phrases(src.words, en); delete src.part; trN(0); src.state = pl(src.phr.length, 'frase'); src.score = undefined;
}
function tidy(ws, reg) {
  const o = []; for (const w of ws) { if (!w.t || !/[\p{L}\p{N}]/u.test(w.t) || /^[\[(].*[\])]$/.test(w.t)) continue; const p = o[o.length - 1]; if (p && w.s < p.e) w.s = p.e; w.e = Math.min(Math.max(w.e, w.s + .06), w.lim); if (w.e <= w.s) continue; o.push({ t: w.t, s: w.s, e: w.e }); }
  // frases repetidas por el modelo (alucinación): misma secuencia de 4+ palabras pegada y dicha imposiblemente rápido
  for (let i = 0; i + 8 <= o.length; i++) for (let n = 4; n <= 12 && i + 2 * n <= o.length; n++) { let q = 1; for (let k = 0; k < n && q; k++) if (norm(o[i + k].t) !== norm(o[i + n + k].t)) q = 0; if (q && o[i + 2 * n - 1].e - o[i + n].s < n * .1) o.splice(i + n, n); }
  // ajusta los bordes a donde realmente empieza y termina la voz
  o.forEach((w, i) => { const p = o[i - 1], n = o[i + 1];
    for (const [a, b] of reg) { if (a > w.s && a < w.e - .04 && !(p && p.e > a - .05 && w.s - p.e < .02 && a - w.s < .06)) w.s = a; if (b < w.e && b > w.s + .05) w.e = b; if (a < w.s && w.s - a < .3 && (!p || p.e <= a)) w.s = a; if (b > w.e && b - w.e < .35 && (!n || n.s >= b)) w.e = b; } });
  return o.map(w => ({ t: w.t, s: +w.s.toFixed(3), e: +w.e.toFixed(3) }));
}
function phrases(ws, en) {
  const P = []; let i0 = 0; ws.forEach((w, i) => { const n = ws[i + 1]; if (!n || /[.?!…]$/.test(w.t) || n.s - w.e > .55 || w.e - ws[i0].s > 12) { P.push({ a: i0, b: i }); i0 = i + 1; } });
  P.forEach(p => { const s = ws[p.a].s, e = ws[p.b].e; let q = 0, n = 0; for (let x = Math.floor(s / .02); x < e / .02 && x < en.length; x++) { q += en[x]; n++; } p.db = n ? q / n : -60; p.v = (p.b - p.a + 1) / Math.max(.3, e - s); });
  const m = P.map(p => p.db).sort((a, b) => a - b), lo = m[Math.floor(m.length * .25)], hi = m[Math.floor(m.length * .75)]; P.forEach(p => { p.en = p.db >= hi && hi - lo > 1 ? 'alta' : p.db <= lo && hi - lo > 1 ? 'baja' : 'media'; delete p.db; }); return P;
}

/* ---------- caras ---------- */
let FD = null;
const loadFD = () => FD ||= (async () => { try {
  const V = await import(hosted ? BASE + 'lib/vision.js' : 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/vision_bundle.mjs'), W = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm/vision_wasm_internal';
  const m = await fetch(hosted ? BASE + 'lib/face.wasm' : 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'); if (!m.ok) return null;
  return await V.FaceDetector.createFromOptions({ wasmLoaderPath: hosted ? BASE + 'lib/vision_wasm.js' : W + '.js', wasmBinaryPath: hosted ? BASE + 'lib/vision.wasm' : W + '.wasm' }, { baseOptions: { modelAssetBuffer: new Uint8Array(await m.arrayBuffer()), delegate: 'CPU' }, runningMode: 'IMAGE', minDetectionConfidence: .5 });
} catch (e) { console.warn('caras', e); return null; } })();
async function facesFor(src, rs) {
  if (src.img || !rs.length) return; const need = []; rs.forEach(r => [.15, .5, .85].forEach(q => { const t = r.a + (r.b - r.a) * q; if (!src.faces.some(f => Math.abs(f[0] - t) < .35)) need.push(t); })); if (!need.length) return;
  const d = await loadFD(); if (!d) return;
  await withEye(src, async v => { for (const t of need) { await seekTo(v, t); const c = shot(v, v.videoWidth, v.videoHeight, 384); let best = null;
    // detector de corto alcance: se mira el cuadro entero y, si es ancho, también por mitades
    const views = [[0, 0, c.width, c.height]]; if (c.width > c.height * 1.2) for (const q of [0, .5, 1]) views.push([(c.width - c.height) * q, 0, c.height, c.height]); else if (c.height > c.width * 1.2) for (const q of [0, .5]) views.push([0, (c.height - c.width) * q, c.width, c.width]);
    for (const [x, y, w, h] of views) { const k = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').drawImage(c, x, y, w, h, 0, 0, w, h); for (const r of d.detect(k).detections) { const b = r.boundingBox, s = r.categories[0].score * Math.sqrt(b.width * b.height); if (!best || s > best.s) best = { s, x: (x + b.originX + b.width / 2) / c.width, y: (y + b.originY + b.height / 2) / c.height, h: b.height / c.height }; } }
    src.faces.push(best ? [+t.toFixed(2), +best.x.toFixed(3), +best.y.toFixed(3), +best.h.toFixed(3)] : [+t.toFixed(2)]); } return true; });
}
function faceIn(src, a, b) { const f = src.faces.filter(x => x.length > 1 && x[0] >= a - .2 && x[0] <= b + .2); if (!f.length) return null; const md = k => f.map(x => x[k]).sort((p, q) => p - q)[Math.floor(f.length / 2)]; return { x: md(1), y: md(2), h: md(3) }; }
/* hoja de contactos para que el cerebro vea el material */
async function sheet(items) { // items: [{ src, t, tag }]
  const cw = 300, ch = 300, cols = Math.min(4, items.length), c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(items.length / cols) * (ch + 34); const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < items.length; i++) { const { src, t, tag } = items[i], X = i % cols * cw, Y = Math.floor(i / cols) * (ch + 34); const put = (el, w, h) => { const s = Math.min(cw / w, ch / h); x.drawImage(el, X + (cw - w * s) / 2, Y + (ch - h * s) / 2, w * s, h * s); }; if (src.img) put(rt.get(src.id).img, src.w, src.h); else await withEye(src, async v => { await seekTo(v, t); put(v, v.videoWidth, v.videoHeight); }); x.fillStyle = '#fff'; x.font = '600 22px sans-serif'; x.fillText(tag, X + 8, Y + ch + 25); }
  return new Promise(r => c.toBlob(r, 'image/jpeg', .82));
}
