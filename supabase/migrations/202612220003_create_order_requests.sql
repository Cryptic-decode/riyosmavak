-- Ensure schema changes run as the table-owning role in the Supabase SQL editor.
reset role;

create table if not exists public.order_requests (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  phone text not null check (char_length(phone) between 7 and 30),
  email text check (email is null or char_length(email) <= 254),
  fulfillment_method text not null check (fulfillment_method in ('delivery', 'pickup')),
  delivery_address text check (
    delivery_address is null or char_length(delivery_address) between 5 and 300
  ),
  preferred_delivery_date date,
  notes text check (notes is null or char_length(notes) <= 1000),
  source text not null default 'website',
  status text not null default 'new' check (
    status in ('new', 'contacted', 'quoted', 'confirmed', 'fulfilled', 'cancelled')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (fulfillment_method <> 'delivery' or delivery_address is not null)
);

create table if not exists public.order_request_items (
  id uuid primary key default gen_random_uuid(),
  order_request_id uuid not null references public.order_requests(id) on delete cascade,
  inventory_id uuid references public.inventory(id) on delete set null,
  product_name text not null check (char_length(product_name) between 2 and 140),
  quantity numeric(12, 2) not null check (quantity > 0),
  unit text not null check (char_length(unit) between 1 and 30),
  created_at timestamptz not null default now()
);

alter table public.order_requests enable row level security;
alter table public.order_request_items enable row level security;

revoke all on table public.order_requests from anon, authenticated;
revoke all on table public.order_request_items from anon, authenticated;

create index if not exists order_requests_status_created_at_idx
  on public.order_requests (status, created_at desc);

create index if not exists order_request_items_order_request_id_idx
  on public.order_request_items (order_request_id);

drop trigger if exists order_requests_set_updated_at on public.order_requests;

create trigger order_requests_set_updated_at
before update on public.order_requests
for each row execute function public.set_updated_at();

create or replace function public.create_order_request(
  p_customer_name text,
  p_phone text,
  p_email text,
  p_fulfillment_method text,
  p_delivery_address text,
  p_preferred_delivery_date date,
  p_notes text,
  p_source text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_order_id uuid;
begin
  if p_items is null
    or jsonb_typeof(p_items) is distinct from 'array'
    or jsonb_array_length(p_items) < 1
    or jsonb_array_length(p_items) > 10 then
    raise exception 'An order request must contain between one and ten items.';
  end if;

  insert into public.order_requests (
    customer_name,
    phone,
    email,
    fulfillment_method,
    delivery_address,
    preferred_delivery_date,
    notes,
    source
  )
  values (
    p_customer_name,
    p_phone,
    nullif(p_email, ''),
    p_fulfillment_method,
    nullif(p_delivery_address, ''),
    p_preferred_delivery_date,
    nullif(p_notes, ''),
    coalesce(nullif(p_source, ''), 'website')
  )
  returning id into new_order_id;

  insert into public.order_request_items (
    order_request_id,
    inventory_id,
    product_name,
    quantity,
    unit
  )
  select
    new_order_id,
    nullif(item->>'inventory_id', '')::uuid,
    item->>'product_name',
    (item->>'quantity')::numeric,
    item->>'unit'
  from jsonb_array_elements(p_items) as item;

  return new_order_id;
end;
$$;

revoke all on function public.create_order_request(
  text,
  text,
  text,
  text,
  text,
  date,
  text,
  text,
  jsonb
) from public, anon, authenticated;

grant execute on function public.create_order_request(
  text,
  text,
  text,
  text,
  text,
  date,
  text,
  text,
  jsonb
) to service_role;
