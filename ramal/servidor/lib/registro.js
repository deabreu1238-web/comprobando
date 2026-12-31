// Lo que va al registro nunca incluye claves: se tapan antes de escribir.
export const tapar = t => String(t || '').replace(/(access_token|appsecret_proof|client_secret|refresh_token|fb_exchange_token|auth_code|code|secret)(["']?\s*[=:]\s*["']?)[^&"'\s,}]+/gi, '$1$2***').replace(/\b(EAA|sk-ant-|shp[a-z]{2}_|ya29\.)[\w.-]{6,}/g, '***').replace(/bot\d+:[\w-]{20,}/g, 'bot***');
export const cerrarError = e => console.error('error', tapar(e && (e.stack || e.message) || e).slice(0, 1500));
