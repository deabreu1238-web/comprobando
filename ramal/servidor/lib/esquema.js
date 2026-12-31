// Toda tabla con datos de una persona lleva "space": ninguna consulta la lee sin ese filtro.
export default `
create table if not exists users(id text primary key, email text unique not null, name text not null default '', pass text not null, boss boolean not null default false, verified boolean not null default false, made timestamptz not null default now());
create table if not exists spaces(id text primary key, name text not null, budget numeric not null default 0, active boolean not null default true, made timestamptz not null default now());
create table if not exists members(space text not null references spaces on delete cascade, user_id text not null references users on delete cascade, role text not null, primary key(space, user_id));
create table if not exists sessions(h text primary key, user_id text not null references users on delete cascade, space text references spaces on delete cascade, exp timestamptz not null);
create table if not exists invites(h text primary key, kind text not null, space text references spaces on delete cascade, role text, user_id text references users on delete cascade, by_id text, exp timestamptz not null);
create table if not exists hits(k text primary key, n int not null, exp timestamptz not null);
create table if not exists settings(k text primary key, v jsonb not null);
create table if not exists subs(space text primary key references spaces on delete cascade, st text not null default 'nueva', plan text not null default '', mp text not null default '', payer text not null default '', price numeric not null default 0, trial boolean not null default false, grac boolean not null default false, until timestamptz, seen timestamptz, made timestamptz not null default now());
create index if not exists subs_mp on subs(mp);
create table if not exists pays(id text primary key, space text references spaces on delete set null, mp text not null, amount numeric not null, cur text not null, at timestamptz not null default now());
create table if not exists docs(space text not null references spaces on delete cascade, path text not null, data jsonb not null, size int not null, at timestamptz not null default now(), primary key(space, path));
create table if not exists usage(id bigserial primary key, space text not null references spaces on delete cascade, user_id text, at timestamptz not null default now(), what text not null, inp int not null, out int not null, usd numeric not null);
create index if not exists usage_i on usage(space, at);
create table if not exists metodo(id text primary key, title text not null, body text not null, at timestamptz not null default now());
create table if not exists lessons(id text primary key, mod text not null default '', title text not null, link text not null default '', body text not null default '', ord bigint not null default 0);
create table if not exists states(h text primary key, kind text not null, space text not null references spaces on delete cascade, user_id text not null, data jsonb not null, exp timestamptz not null);
create table if not exists conns(id text primary key, space text not null references spaces on delete cascade, kind text not null, ext text not null, name text not null, secret text not null, meta jsonb not null default '{}', st text not null default 'ok', err text not null default '', exp timestamptz, made timestamptz not null default now(), unique(space, kind, ext));
create table if not exists launches(space text not null references spaces on delete cascade, k text not null, data jsonb not null, st text not null, at timestamptz not null default now(), primary key(space, k));
create table if not exists acts(id bigserial primary key, space text not null references spaces on delete cascade, user_id text, client text not null default '', what text not null, data jsonb not null default '{}', at timestamptz not null default now());
create table if not exists jobs(id text primary key, space text not null references spaces on delete cascade, p text not null, user_id text, st text not null default 'va', opt jsonb not null default '{}', ev jsonb not null default '{}', res jsonb not null default '{}', llave text, beat timestamptz, desde timestamptz, vueltas int not null default 0, vista timestamptz not null default now(), made timestamptz not null default now(), fin timestamptz);
create unique index if not exists jobs_uno on jobs(space, p) where st='va';
create table if not exists calls(job text not null references jobs on delete cascade, h text not null, data jsonb not null, primary key(job, h));
create table if not exists asks(code text primary key, mail text not null, kind text not null, txt text not null default '', done boolean not null default false, at timestamptz not null default now());
create table if not exists erased(code text primary key, at timestamptz not null default now(), n int not null default 0);
`;
