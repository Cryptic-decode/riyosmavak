create extension if not exists pgcrypto;

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (char_length(phone) between 7 and 30),
  subject text not null check (
    subject in (
      'Cement supply',
      'Concrete blocks',
      'Other building materials',
      'Property enquiry',
      'Import or export',
      'General enquiry'
    )
  ),
  message text not null check (char_length(message) between 10 and 1500),
  source text not null default 'website',
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;

revoke all on table public.enquiries from anon, authenticated;

create index if not exists enquiries_status_created_at_idx
  on public.enquiries (status, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists enquiries_set_updated_at on public.enquiries;

create trigger enquiries_set_updated_at
before update on public.enquiries
for each row execute function public.set_updated_at();
