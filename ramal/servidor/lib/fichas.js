// La nube de Ramal: un documento por cosa, separado por espacio.
import { q, one } from './base.js';
import { ruta, mal } from './web.js';
import { uid } from './claves.js';
const RX = /^(proyectos|metodo|radar|embudos|clases|charlas|avisos)\/[A-Za-z0-9_~-]{1,120}$/, MAX = 400_000, TOTAL = 60 * 1024 * 1024;
/* cambia un documento desde el servidor sin pisar lo que alguien esté guardando en ese momento */
export async function cambiar(space, path, f, nuevo) { for (let i = 0; i < 8; i++) { const r = await one('select data from docs where space=$1 and path=$2', [space, path]), viejo = r ? r.data.rev || '' : '', d = r ? r.data : nuevo ? {} : null; if (!d) return null; if (await f(d) === false) return d; d.id ||= path.split('/')[1]; d.upd = Date.now(); d.rev = uid(); const j = JSON.stringify(d); if (j.length > MAX) mal(413, 'too_large'); const n = await q(`insert into docs(space,path,data,size) values($1,$2,$3,$4) on conflict(space,path) do update set data=excluded.data, size=excluded.size, at=now() where coalesce(docs.data->>'rev','')=$5 returning 1`, [space, path, j, j.length, viejo]); if (n.length) return d; } mal(409, 'conflicto'); }
const ok = p => RX.test(p) ? p : mal(400, 'invalid_path');
ruta('GET', '/fichas', 'lector', async ({ s }) => (await q('select path, data from docs where space=$1', [s.space])).map(r => ({ k: r.path, data: r.data })));
ruta('GET', '/ficha/:c/:id', 'lector', async ({ s, p }) => { const r = await one('select data from docs where space=$1 and path=$2', [s.space, ok(p.c + '/' + p.id)]); return { existe: !!r, data: r && r.data }; });
ruta('POST', '/ficha/:c/:id', 'editor', async ({ s, p, b }) => {
  const k = ok(p.c + '/' + p.id); if (!b.data || typeof b.data !== 'object' || Array.isArray(b.data)) mal(400, 'invalid_data'); const j = JSON.stringify(b.data); if (j.length > MAX) mal(413, 'too_large');
  { const t = await one('select coalesce(sum(size),0)::bigint t from docs where space=$1', [s.space]); if (Number(t.t) + j.length > TOTAL) mal(507, 'quota_exceeded'); }
  // "base": la revisión que se cree estar pisando. Si otra compu guardó antes, no se pisa.
  if ('base' in b) { const r = await q(`insert into docs(space,path,data,size) values($1,$2,$3,$4) on conflict(space,path) do update set data=excluded.data, size=excluded.size, at=now() where coalesce(docs.data->>'rev','')=$5 returning 1`, [s.space, k, j, j.length, String(b.base || '')]); if (!r.length) mal(409, 'conflicto'); return { ok: 1 }; }
  await q('insert into docs(space,path,data,size) values($1,$2,$3,$4) on conflict(space,path) do update set data=excluded.data, size=excluded.size, at=now()', [s.space, k, j, j.length]); return { ok: 1 };
});
ruta('DELETE', '/ficha/:c/:id', 'editor', async ({ s, p }) => { await q('delete from docs where space=$1 and path=$2', [s.space, ok(p.c + '/' + p.id)]); return { ok: 1 }; });
