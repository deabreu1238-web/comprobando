-- ============================================================
-- CAJA DE LA AGENCIA · tablas nuevas (no toca nada de lo anterior)
-- Supabase -> SQL Editor -> New query -> pegá TODO -> Run.
-- Se puede correr más de una vez sin romper nada.
-- Cada fila queda atada al usuario que la crea: solo vos ves tus datos.
-- ============================================================

create table if not exists public.caja_clientes (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre text not null check (length(trim(nombre)) > 0),
  empresa text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  servicio text not null default '',
  estado text not null default 'activo' check (estado in ('activo', 'pausado', 'baja')),
  alta date not null default current_date,
  notas text not null default '',
  ultimo_aviso date,
  creado timestamptz not null default now()
);

-- Lo que se le cobra a cada cliente: abonos mensuales o pagos únicos.
create table if not exists public.caja_abonos (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  cliente_id uuid not null references public.caja_clientes(id) on delete cascade,
  concepto text not null default '',
  monto numeric(14,2) not null check (monto > 0),
  moneda text not null default 'USD' check (moneda in ('USD', 'ARS')),
  frecuencia text not null default 'mensual' check (frecuencia in ('mensual', 'unico')),
  dia smallint not null default 1 check (dia between 1 and 31),
  desde date not null default current_date,
  hasta date,
  creado timestamptz not null default now(),
  check (hasta is null or hasta >= desde)
);

-- Todo el dinero que entra (ingreso) y sale (gasto).
create table if not exists public.caja_movimientos (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('ingreso', 'gasto')),
  fecha date not null default current_date,
  monto numeric(14,2) not null check (monto > 0),
  moneda text not null default 'USD' check (moneda in ('USD', 'ARS')),
  cliente_id uuid references public.caja_clientes(id) on delete set null,
  categoria text not null default '',
  medio text not null default '',
  nota text not null default '',
  fijo boolean not null default false,
  creado timestamptz not null default now()
);

-- Preferencias: moneda base, dólar, plantilla de WhatsApp, categorías, medios.
create table if not exists public.caja_ajustes (
  owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  datos jsonb not null default '{}'::jsonb,
  actualizado timestamptz not null default now()
);

create index if not exists caja_clientes_owner on public.caja_clientes (owner, estado);
create index if not exists caja_abonos_cliente on public.caja_abonos (owner, cliente_id);
create index if not exists caja_mov_fecha on public.caja_movimientos (owner, fecha desc);
create index if not exists caja_mov_cliente on public.caja_movimientos (cliente_id);

alter table public.caja_clientes enable row level security;
alter table public.caja_abonos enable row level security;
alter table public.caja_movimientos enable row level security;
alter table public.caja_ajustes enable row level security;

drop policy if exists caja_clientes_dueno on public.caja_clientes;
create policy caja_clientes_dueno on public.caja_clientes for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

drop policy if exists caja_abonos_dueno on public.caja_abonos;
create policy caja_abonos_dueno on public.caja_abonos for all to authenticated
  using (owner = auth.uid())
  with check (owner = auth.uid() and exists (select 1 from public.caja_clientes c where c.id = cliente_id and c.owner = auth.uid()));

drop policy if exists caja_mov_dueno on public.caja_movimientos;
create policy caja_mov_dueno on public.caja_movimientos for all to authenticated
  using (owner = auth.uid())
  with check (owner = auth.uid() and (cliente_id is null or exists (select 1 from public.caja_clientes c where c.id = cliente_id and c.owner = auth.uid())));

drop policy if exists caja_ajustes_dueno on public.caja_ajustes;
create policy caja_ajustes_dueno on public.caja_ajustes for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

revoke all on public.caja_clientes, public.caja_abonos, public.caja_movimientos, public.caja_ajustes from anon;
grant select, insert, update, delete on public.caja_clientes, public.caja_abonos, public.caja_movimientos, public.caja_ajustes to authenticated;
