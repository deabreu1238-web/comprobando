// Cifrado, firmas y contraseñas. Todo sale de APP_SECRET, que vive solo en el servidor.
import { createHmac, createHash, createCipheriv, createDecipheriv, hkdfSync, randomBytes, scrypt as sc, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(sc);
export const secretOk = () => (process.env.APP_SECRET || '').length >= 32;
const key = w => { if (!secretOk()) throw Object.assign(new Error('APP_SECRET falta o es corta'), { code: 'sin_secreto' }); return Buffer.from(hkdfSync('sha256', process.env.APP_SECRET, 'fabrica', w, 32)); };
export const azar = (n = 32) => randomBytes(n).toString('base64url');
export const uid = () => azar(9).replace(/[-_]/g, 'x');
export const sha = s => createHash('sha256').update(s).digest('hex');
export const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
export const hmac = (k, s, enc = 'hex') => createHmac('sha256', k).update(s).digest(enc);
/* el "dueño" del dato va atado al cifrado: una clave copiada a otro espacio no se puede abrir */
export function cifrar(o, own) { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key('cifrado'), iv); c.setAAD(Buffer.from(own)); const d = Buffer.concat([c.update(JSON.stringify(o), 'utf8'), c.final()]); return ['1', iv.toString('base64url'), c.getAuthTag().toString('base64url'), d.toString('base64url')].join('.'); }
export function abrir(s, own) { const [v, iv, t, d] = String(s).split('.'); if (v !== '1') throw Object.assign(new Error('formato'), { code: 'clave_ilegible' }); try { const c = createDecipheriv('aes-256-gcm', key('cifrado'), Buffer.from(iv, 'base64url'), { authTagLength: 16 }); c.setAAD(Buffer.from(own)); c.setAuthTag(Buffer.from(t, 'base64url')); return JSON.parse(Buffer.concat([c.update(Buffer.from(d, 'base64url')), c.final()]).toString('utf8')); } catch { throw Object.assign(new Error('No se pudo abrir la clave guardada'), { code: 'clave_ilegible' }); } }
const O = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export async function guardarPass(p) { const s = randomBytes(16); return s.toString('base64url') + '.' + (await scrypt(p.normalize('NFKC'), s, 32, O)).toString('base64url'); }
const NADA = 'AAAAAAAAAAAAAAAAAAAAAA.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
/* si el usuario no existe igual se hace la cuenta, para que tarde lo mismo */
export async function verPass(p, h) { const [s, d] = (h || NADA).split('.'); const x = await scrypt(String(p).normalize('NFKC'), Buffer.from(s, 'base64url'), 32, O); return timingSafeEqual(x, Buffer.from(d, 'base64url')) && !!h; }
