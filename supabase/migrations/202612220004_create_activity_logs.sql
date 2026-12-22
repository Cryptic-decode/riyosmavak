reset role;

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_type text not null check (actor_type in ('admin', 'customer', 'system')),
  actor_name text not null check (char_length(actor_name) between 1 and 120),
  actor_id uuid,
  action text not null check (char_length(action) between 2 and 80),
  entity_type text not null check (entity_type in ('enquiry', 'order_request', 'inventory')),
  entity_id uuid,
  summary text not null check (char_length(summary) between 2 and 240),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.activity_logs enable row level security;

revoke all on table public.activity_logs from anon, authenticated;

create index if not exists activity_logs_created_at_idx
  on public.activity_logs (created_at desc);

create index if not exists activity_logs_entity_idx
  on public.activity_logs (entity_type, entity_id);
