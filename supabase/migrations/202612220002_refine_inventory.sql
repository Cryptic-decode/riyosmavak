-- Supabase SQL Editor can retain an impersonated role for a query session.
-- Schema changes must run as the table-owning postgres role.
reset role;

alter table public.inventory
  drop constraint if exists inventory_availability_check;

update public.inventory
set availability = case availability
  when 'tracked' then 'stocked'
  when 'on_request' then 'order_only'
  when 'archived' then 'inactive'
  else availability
end;

alter table public.inventory
  rename column name to product_name;

alter table public.inventory
  rename column quantity to stock_quantity;

alter table public.inventory
  rename column low_stock_threshold to reorder_level;

alter table public.inventory
  rename column availability to stocking_method;

alter table public.inventory
  rename column description to notes;

alter table public.inventory
  add column if not exists brand_or_variant text
    check (brand_or_variant is null or char_length(brand_or_variant) <= 100),
  add column if not exists selling_price numeric(14, 2)
    check (selling_price is null or selling_price >= 0);

alter table public.inventory
  add constraint inventory_stocking_method_check
  check (stocking_method in ('stocked', 'order_only', 'inactive'));

drop index if exists public.inventory_availability_name_idx;

create index if not exists inventory_stocking_method_product_name_idx
  on public.inventory (stocking_method, product_name);
