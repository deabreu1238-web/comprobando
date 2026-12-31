// Mails por Resend. Sin RESEND_API_KEY y MAIL_FROM no se manda nada y el registro funciona sin prueba gratis.
import { esc, mal } from './web.js';
import { tapar } from './registro.js';
export const hayCorreo = () => !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
export async function correo(a, asunto, texto, boton, link) {
  if (!hayCorreo()) return; const M = process.env.BRAND_NAME || 'Ramal', html = `<div style="font:16px/1.6 Arial,sans-serif;color:#11151c;max-width:480px;margin:0 auto;padding:24px"><p style="font-size:22px;font-weight:bold;margin:0 0 16px">${esc(asunto)}</p><p>${esc(texto)}</p><p style="margin:28px 0"><a href="${esc(link)}" style="background:#0b3ea8;color:#fff;padding:14px 22px;border-radius:7px;text-decoration:none;font-weight:bold">${esc(boton)}</a></p><p style="font-size:13px;color:#5a6270">Si el botón no anda, copiá este link: ${esc(link)}</p></div>`;
  let r; try { r = await fetch((process.env.MAIL_URL_PRUEBA || 'https://api.resend.com') + '/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.MAIL_FROM, to: [a], subject: `${asunto} en ${M}`, html, text: `${texto}\n\n${boton}: ${link}` }), signal: AbortSignal.timeout(15_000) }); } catch { r = null; }
  if (!r || !r.ok) { console.error('correo', r ? r.status + ' ' + tapar(await r.text().catch(() => '')).slice(0, 200) : 'sin respuesta'); mal(502, 'correo', 'No pudimos mandar el mail. Probá de nuevo en un rato.'); }
}
