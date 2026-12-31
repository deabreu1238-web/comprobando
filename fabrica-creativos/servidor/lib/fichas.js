// La "nube" de la Fábrica: fichas por espacio, con el mismo contrato que usa js/nube.js.
import { q, one } from './base.js';
import { ruta, mal } from './web.js';
const RX = /^(fichas|partes)\/[A-Za-z0-9_~-]{1,120}$/, MAX = 400_000, TOTAL = 300 * 1024 * 1024;
const ok = p => RX.test(p) ? p : mal(400, 'invalid_path');
ruta('GET', '/fichas', 'lector', async ({ s }) => (await q(`select path, data from docs where space=$1 and path like 'fichas/%'`, [s.space])).map(r => ({ id: r.path.slice(7), data: r.data })));
ruta('GET', '/ficha/:c/:id', 'lector', async ({ s, p }) => { const r = await one('select data from docs where space=$1 and path=$2', [s.space, ok(p.c + '/' + p.id)]); return { existe: !!r, data: r && r.data }; });
ruta('POST', '/ficha/:c/:id', 'editor', async ({ s, p, b }) => {
  const k = ok(p.c + '/' + p.id); if (!b.data || typeof b.data !== 'object' || Array.isArray(b.data)) mal(400, 'invalid_data'); const j = JSON.stringify(b.data); if (j.length > MAX) mal(413, 'too_large');
  if (p.c === 'partes') { const t = await one('select coalesce(sum(size),0)::bigint t from docs where space=$1', [s.space]); if (Number(t.t) + j.length > TOTAL) mal(507, 'quota_exceeded'); }
  // "base": la revisión que se cree estar pisando. Si otra compu guardó antes, no se pisa.
  if ('base' in b) { const r = await q(`insert into docs(space,path,data,size) values($1,$2,$3,$4) on conflict(space,path) do update set data=excluded.data, size=excluded.size, at=now() where coalesce(docs.data->>'rev','')=$5 returning 1`, [s.space, k, j, j.length, String(b.base || '')]); if (!r.length) mal(409, 'conflicto'); return { ok: 1 }; }
  await q('insert into docs(space,path,data,size) values($1,$2,$3,$4) on conflict(space,path) do update set data=excluded.data, size=excluded.size, at=now()', [s.space, k, j, j.length]); return { ok: 1 };
});
ruta('DELETE', '/ficha/:c/:id', 'editor', async ({ s, p }) => { await q('delete from docs where space=$1 and path=$2', [s.space, ok(p.c + '/' + p.id)]); return { ok: 1 }; });
