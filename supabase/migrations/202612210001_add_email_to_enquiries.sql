alter table public.enquiries
  add column if not exists email text;

alter table public.enquiries
  drop constraint if exists enquiries_email_length_check;

alter table public.enquiries
  add constraint enquiries_email_length_check
  check (email is null or char_length(email) <= 254);
