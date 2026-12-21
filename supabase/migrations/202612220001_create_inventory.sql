create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  category text not null check (char_length(category) between 2 and 80),
  unit text not null check (char_length(unit) between 1 and 30),
  quantity numeric(12, 2) not null default 0 check (quantity >= 0),
  low_stock_threshold numeric(12, 2) not null default 0 check (low_stock_threshold >= 0),
  availability text not null default 'tracked' check (availability in ('tracked', 'on_request', 'archived')),
  description text check (description is null or char_length(description) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.inventory enable row level security;

revoke all on table public.inventory from anon, authenticated;

create index if not exists inventory_availability_name_idx
  on public.inventory (availability, name);

drop trigger if exists inventory_set_updated_at on public.inventory;

create trigger inventory_set_updated_at
before update on public.inventory
for each row execute function public.set_updated_at();
