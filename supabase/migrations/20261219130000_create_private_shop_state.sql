create table public.shop_state (
  id integer primary key check (id = 1),
  version bigint not null default 1,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.shop_state enable row level security;
revoke all on table public.shop_state from public, anon, authenticated;
grant all on table public.shop_state to service_role;
