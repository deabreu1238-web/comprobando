// Base de datos: Postgres por DATABASE_URL. Para pruebas y uso local sin Postgres, PGlite (BASE_LOCAL=carpeta o "memoria").
import esquema from './esquema.js';
let P = null;
async function open() {
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg'); pg.types.setTypeParser(1700, Number); pg.types.setTypeParser(20, Number); pg.types.setTypeParser(1082, s => s);
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL), pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: Number(process.env.DB_MAX) || 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000, ...(local || /sslmode=/.test(process.env.DATABASE_URL) ? {} : { ssl: { rejectUnauthorized: true } }) });
    pool.on('error', e => console.error('base', e.code || e.name));
    // el candado evita que dos instancias creen las tablas a la vez
    const c = await pool.connect(); try { await c.query('begin'); await c.query('select pg_advisory_xact_lock(77120)'); await c.query(esquema); await c.query('commit'); } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
    return { q: async (t, p) => (await pool.query(t, p)).rows, tx: async f => { const c = await pool.connect(); try { await c.query('begin'); const r = await f(async (t, p) => (await c.query(t, p)).rows); await c.query('commit'); return r; } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); } }, end: () => pool.end() };
  }
  if (process.env.BASE_LOCAL) {
    const { PGlite, types } = await import('@electric-sql/pglite'), db = new PGlite(process.env.BASE_LOCAL === 'memoria' ? undefined : process.env.BASE_LOCAL, { parsers: { [types.NUMERIC]: Number, [types.INT8]: Number, [types.DATE]: s => s } });
    await db.exec(esquema); return { q: async (t, p) => (await db.query(t, p)).rows, tx: f => db.transaction(x => f(async (t, p) => (await x.query(t, p)).rows)), end: () => db.close() };
  }
  throw Object.assign(new Error('Falta DATABASE_URL'), { code: 'sin_base' });
}
const get = () => P ||= open().catch(e => { P = null; throw e; });
export const q = async (t, p = []) => (await get()).q(t, p);
export const one = async (t, p) => (await q(t, p))[0] || null;
export const tx = async f => (await get()).tx(f);
export const cerrar = async () => { if (P) { const p = P; P = null; (await p).end(); } };
