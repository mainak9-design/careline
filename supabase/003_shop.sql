-- Careline 003: the shop's "Sell with Careline" enquiries.
-- Run once in Supabase → SQL Editor. Safe to run again.
-- Anyone (signed in or not) can SUBMIT through the function below. Nobody can read the table
-- from the app: you read it in Supabase → Table Editor → seller_enquiries.

create table if not exists public.seller_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  company text not null check (char_length(company) between 2 and 120),
  email text not null check (char_length(email) <= 160 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone text check (phone is null or char_length(phone) <= 20),
  website text check (website is null or char_length(website) <= 200),
  category text not null check (category in ('pain-relief', 'period-products', 'devices', 'wellness', 'other')),
  product text not null check (char_length(product) between 2 and 160),
  certifications text check (certifications is null or char_length(certifications) <= 300),
  message text check (message is null or char_length(message) <= 1000),
  status text not null default 'new' check (status in ('new', 'reviewing', 'approved', 'declined'))
);

alter table public.seller_enquiries enable row level security;
-- No policies on purpose: the app cannot read or change rows directly.

create or replace function public.seller_enquiry_submit(
  p_name text, p_company text, p_email text, p_phone text, p_website text,
  p_category text, p_product text, p_certifications text, p_message text
) returns void
language plpgsql security definer set search_path = public as $$
begin
  -- Flood guards: 30 enquiries an hour overall, 3 a day per email.
  if (select count(*) from seller_enquiries where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'busy';
  end if;
  if (select count(*) from seller_enquiries where lower(email) = lower(trim(p_email)) and created_at > now() - interval '1 day') >= 3 then
    raise exception 'too_many';
  end if;
  insert into seller_enquiries (name, company, email, phone, website, category, product, certifications, message)
  values (trim(p_name), trim(p_company), lower(trim(p_email)), nullif(trim(p_phone), ''), nullif(trim(p_website), ''),
          p_category, trim(p_product), nullif(trim(p_certifications), ''), nullif(trim(p_message), ''));
end $$;

revoke all on function public.seller_enquiry_submit(text, text, text, text, text, text, text, text, text) from public;
grant execute on function public.seller_enquiry_submit(text, text, text, text, text, text, text, text, text) to anon, authenticated;
