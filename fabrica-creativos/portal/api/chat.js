// Chat para clientes. La clave de Claude vive solo acá, en el servidor (variable ANTHROPIC_API_KEY).
import Anthropic from '@anthropic-ai/sdk';
import { createHash } from 'node:crypto';
import D from '../lib/clientes.js';

const MODEL = process.env.CHAT_MODEL || 'claude-opus-5-6';
const DAY_MAX = Number(process.env.LIMITE_DIARIO) || 150;
const FORMAT = { type: 'json_schema', schema: { type: 'object', additionalProperties: false, required: ['respuesta', 'pasar', 'resumen'], properties: { respuesta: { type: 'string' }, pasar: { type: 'boolean' }, resumen: { type: 'string' } } } };

/* Freno por cliente. Vive en la memoria de cada instancia: corta abusos comunes, no reemplaza al límite de gasto de la cuenta. */
const hits = new Map();
function limited(k) {
  const now = Date.now(), L = (hits.get(k) || []).filter(t => now - t < 864e5);
  if (L.length >= DAY_MAX) return 'dia';
  if (L.filter(t => now - t < 60e3).length >= 10) return 'minuto';
  L.push(now); hits.set(k, L); return null;
}
const misses = new Map();
function guessing(ip) { const now = Date.now(), L = (misses.get(ip) || []).filter(t => now - t < 6e5); if (misses.size > 5000) misses.clear(); misses.set(ip, L); return L.length >= 20; }

const find = code => { const h = createHash('sha256').update(String(code || '').trim().toUpperCase()).digest('hex'); return D.clientes.find(c => c.h === h); };

function turns(list) {
  if (!Array.isArray(list)) return null;
  const out = list.slice(-13).filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim()).map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
  while (out.length && out[0].role !== 'user') out.shift();
  return out.length && out[out.length - 1].role === 'user' ? out : null;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' });
  let b; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { b = null; }
  if (!b || typeof b !== 'object') return res.status(400).json({ error: 'pedido' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'sin-ip';
  if (guessing(ip)) return res.status(429).json({ error: 'minuto' });
  const c = find(b.codigo);
  if (!c) { misses.get(ip).push(Date.now()); return res.status(401).json({ error: 'codigo' }); }
  if (b.entrar) return res.status(200).json({ agencia: D.agencia, cliente: c.n, color: c.color, sugerencias: c.sug, ia: !!process.env.ANTHROPIC_API_KEY });
  const messages = turns(b.mensajes);
  if (!messages) return res.status(400).json({ error: 'pedido' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'sin_clave' });
  const lim = limited(c.h);
  if (lim) return res.status(429).json({ error: lim });

  const haiku = MODEL.includes('haiku');
  try {
    const r = await new Anthropic({ timeout: 25_000, maxRetries: 1 }).beta.messages.create({
      model: MODEL, max_tokens: 4000,
      system: [{ type: 'text', text: c.sys, cache_control: { type: 'ephemeral' } }],
      output_config: { effort: 'low', format: FORMAT }, messages,
      // si el modelo rechaza un pedido por error, otro modelo contesta en la misma llamada
      ...(haiku ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
    });
    if (r.stop_reason !== 'end_turn') return res.status(502).json({ error: 'reintentar' });
    const j = JSON.parse(r.content.filter(x => x.type === 'text').map(x => x.text).join(''));
    return res.status(200).json({ respuesta: String(j.respuesta || ''), pasar: j.pasar === true, resumen: String(j.resumen || '').slice(0, 600) });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) { console.error('La clave de Claude no es válida o no tiene permiso.'); return res.status(503).json({ error: 'sin_clave' }); }
    if (e instanceof Anthropic.RateLimitError) return res.status(429).json({ error: 'minuto' });
    if (e instanceof Anthropic.APIError) console.error('Error de Claude', e.status, e.type || e.name);
    else console.error('Error', e && e.name);
    return res.status(502).json({ error: 'reintentar' });
  }
}
