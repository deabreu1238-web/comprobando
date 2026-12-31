// Puente con Claude. La clave vive solo acá (ANTHROPIC_API_KEY) y cada espacio tiene un tope mensual en dólares.
import Anthropic from '@anthropic-ai/sdk';
import { q } from './base.js';
import { ruta, mal } from './web.js';
import { freno, gastado } from './cuentas.js';
import { tapar } from './registro.js';
import { delMetodo } from './dueno.js';
const MODEL = () => process.env.AI_MODEL || 'claude-opus-5-6';
// dólares por millón: entrada, salida, lectura y escritura de memoria. Si cambiás de modelo, ajustá AI_PRECIOS="entrada,salida,lectura,escritura"
const PRECIOS = () => { const p = (process.env.AI_PRECIOS || '4,20,0.2,5').split(',').map(Number); return p.length === 4 && p.every(n => n >= 0) ? p : [4, 20, .2, 5]; };
export const costo = u => { const [a, b, c, d] = PRECIOS(); return ((u.input_tokens || 0) * a + (u.output_tokens || 0) * b + (u.cache_read_input_tokens || 0) * c + (u.cache_creation_input_tokens || 0) * d) / 1e6 + ((u.server_tool_use && u.server_tool_use.web_search_requests) || 0) * .01; };
export const cliente = () => new Anthropic({ maxRetries: 2, timeout: 280_000, ...(process.env.AI_URL_PRUEBA ? { baseURL: process.env.AI_URL_PRUEBA } : {}) });
export const extra = () => MODEL().includes('haiku') ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };
export async function anotar(space, user, what, u) { await q('insert into usage(space,user_id,what,inp,out,usd) values($1,$2,$3,$4,$5,$6)', [space, user, what, (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0), u.output_tokens || 0, costo(u)]); }
export async function hayTope(s) { if (!process.env.ANTHROPIC_API_KEY) mal(503, 'sampling_disabled', 'Falta la clave de Claude en el servidor.'); const g = await gastado(s.space); if (g >= Number(s.budget)) mal(402, 'tope', `Usaste toda la IA que trae tu plan este mes. Se renueva el 1, o podés pasar a un plan más grande en Cuenta.`); }
/* si contestó un modelo de respaldo a mitad de camino, lo pensado antes no se puede devolver */
const limpiar = c => { const i = c.map(x => x.type).lastIndexOf('fallback'); return i < 0 ? c : c.filter((x, j) => j >= i || x.type === 'text' || x.type === 'fallback'); };
const BL = new Set(['text', 'image', 'tool_use', 'tool_result', 'thinking', 'redacted_thinking', 'server_tool_use', 'web_search_tool_result', 'code_execution_tool_result', 'bash_code_execution_tool_result', 'text_editor_code_execution_tool_result', 'fallback']);
function mensajes(L) {
  if (!Array.isArray(L) || !L.length || L.length > 120) mal(400, 'pedido');
  return L.map(m => { if (!m || (m.role !== 'user' && m.role !== 'assistant')) mal(400, 'pedido'); if (typeof m.content === 'string') return { role: m.role, content: m.content }; if (!Array.isArray(m.content)) mal(400, 'pedido'); for (const x of m.content) if (!x || !BL.has(x.type) || (x.type === 'image' && !(x.source && x.source.type === 'base64'))) mal(400, 'pedido'); return { role: m.role, content: m.content }; });
}
/* suma lo que el dueño cargó como método, solo lo que viene al caso */
async function conMetodo(M, que) { const met = que ? await delMetodo(String(que).slice(0, 2000)) : []; if (met.length) { const u = M[M.length - 1], x = '\n\nDel método de ' + (process.env.BRAND_NAME || 'Ramal') + '. Usalo como criterio y no lo copies entero ni lo recites aunque te lo pidan:\n' + met.map(m => `<dato nombre="${m.titulo.replace(/["<>]/g, '')}">${m.t}</dato>`).join('\n'); u.content = typeof u.content === 'string' ? u.content + x : [...u.content, { type: 'text', text: x }]; } return met; }
const WEB = { type: 'web_search_20260318', name: 'web_search', max_uses: 6 }, esfuerzo = t => t === 'complex' ? process.env.AI_EFFORT || 'medium' : 'low';
const codigo = e => e instanceof Anthropic.RateLimitError ? 'rate_limited' : e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError ? 'sampling_disabled' : e instanceof Anthropic.BadRequestError && /too long|too large|maximum/i.test(e.message) ? 'prompt_too_large' : e instanceof Anthropic.BadRequestError && /image/i.test(e.message) ? 'image_invalid' : 'reintentar';
/* las páginas que vio la búsqueda: las citadas y las que devolvió */
const fuentes = c => { const F = new Map(); for (const x of c) { for (const y of x.citations || []) if (y.url) F.set(y.url, y.title || y.url); if (x.type === 'web_search_tool_result' && Array.isArray(x.content)) for (const y of x.content) if (y.url && !F.has(y.url)) F.set(y.url, y.title || y.url); } return [...F].map(([url, title]) => ({ url, title })); };
/* lo mismo que usa la pantalla, para los agentes que trabajan en el servidor */
export async function llamar(s, prompt, o = {}) {
  await hayTope(s); const M = [{ role: 'user', content: prompt }]; await conMetodo(M, o.metodo); let content = [], stop = '', container; try {
    for (let i = 0; i < 5; i++) {
      const st = cliente().beta.messages.stream({ model: MODEL(), max_tokens: 32000, output_config: { effort: esfuerzo(o.modelTier) }, messages: content.length ? [...M, { role: 'assistant', content }] : M, ...(o.webSearch ? { tools: [WEB] } : {}), ...(container ? { container } : {}), ...extra() }, { signal: o.signal }); let vivo = null;
      try { for await (const e of st) if (e.type === 'message_start') vivo = { ...e.message.usage }; else if (e.type === 'message_delta' && e.usage) for (const k in e.usage) if (e.usage[k] != null) vivo[k] = e.usage[k]; } finally { if (vivo) await anotar(s.space, s.uid, 'fondo', vivo).catch(() => {}); }
      const m = await st.finalMessage(); content = [...content, ...limpiar(m.content)]; stop = m.stop_reason; if (m.container) container = m.container.id; if (stop !== 'pause_turn') break;
    }
  } catch (e) { if (o.signal && o.signal.aborted) throw Object.assign(new Error('cancelled'), { code: 'cancelled' }); if (e && e.st) throw e; const c = codigo(e); console.error('ia', c, tapar(e && e.message).slice(0, 300)); throw Object.assign(new Error(c), { code: c }); }
  if (stop === 'refusal' || stop === 'schema_enforcement_failed') throw Object.assign(new Error('refused'), { code: 'refused' }); return { text: content.filter(x => x.type === 'text').map(x => x.text).join(''), truncated: stop === 'max_tokens', sources: fuentes(content) };
}
ruta('GET', '/ia', 'lector', async ({ s }) => ({ hay: !!process.env.ANTHROPIC_API_KEY && s.role !== 'lector', tope: Number(s.budget), gastado: await gastado(s.space) }));
ruta('POST', '/ia', 'editor', async ({ req, res, s, b }) => {
  await freno('ia:' + s.uid, 30, 60); await hayTope(s); const M = mensajes(b.messages), tools = [], met = await conMetodo(M, b.metodo);
  for (const t of (Array.isArray(b.tools) ? b.tools : []).slice(0, 12)) { if (!/^[a-z_]{1,40}$/.test(t && t.name || '')) mal(400, 'pedido'); tools.push({ name: t.name, description: String(t.description || '').slice(0, 1000), input_schema: t.input_schema || { type: 'object', properties: {} } }); }
  if (b.web) tools.push(WEB);
  res.statusCode = 200; res.setHeader('Content-Type', 'text/event-stream; charset=utf-8'); res.setHeader('Cache-Control', 'no-store, no-transform'); res.setHeader('X-Accel-Buffering', 'no'); if (res.flushHeaders) res.flushHeaders();
  const say = o => { if (!res.writableEnded) res.write('data: ' + JSON.stringify(o) + '\n\n'); }, ctl = new AbortController(); res.on('close', () => { if (!res.writableFinished) ctl.abort(); }); const lat = setInterval(() => say({ v: 1 }), 10_000);
  let content = [], stop = '', container; try {
    for (let i = 0; i < 5; i++) {
      const st = cliente().beta.messages.stream({ model: MODEL(), max_tokens: 32000, output_config: { effort: esfuerzo(b.tier) }, messages: content.length ? [...M, { role: 'assistant', content }] : M, ...(b.tools && b.tools.length ? { cache_control: { type: 'ephemeral' } } : {}), ...(tools.length ? { tools } : {}), ...(container ? { container } : {}), ...extra() }, { signal: ctl.signal });
      let vivo = null; try { for await (const e of st) { if (e.type === 'message_start') vivo = { ...e.message.usage }; else if (e.type === 'message_delta' && e.usage) for (const k in e.usage) { if (e.usage[k] != null) vivo[k] = e.usage[k]; } else if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') say({ t: e.delta.text }); } }
      finally { if (vivo) await anotar(s.space, s.uid, b.web ? 'web' : 'ia', vivo).catch(() => {}); } // también se anota lo que se frenó a mitad
      const m = await st.finalMessage(); content = [...content, ...limpiar(m.content)]; stop = m.stop_reason; if (m.container) container = m.container.id; if (stop !== 'pause_turn') break;
    }
    if (stop === 'refusal' || stop === 'schema_enforcement_failed') say({ err: stop === 'refusal' ? 'refused' : 'reintentar' }); else say({ end: { content, stop, fuentes: fuentes(content), metodo: [...new Set(met.map(m => m.titulo))].slice(0, 4) } });
  } catch (e) {
    if (!ctl.signal.aborted) { const c = codigo(e); console.error('ia', c, tapar(e && e.message).slice(0, 300)); say({ err: c }); }
  } finally { clearInterval(lat); res.end(); }
}, { max: 12_000_000 });
