-- Careline 004: richer period logs, extra signs, and seller product photos.
-- Run once in Supabase → SQL Editor, after 003_shop.sql. Safe to run again.

-- 1) Period details doctors ask about (NHS: how often you change, clots) and whether pain relief helped.
alter table public.daily_logs add column if not exists pads smallint check (pads between 0 and 40);
alter table public.daily_logs add column if not exists clots boolean;
alter table public.daily_logs add column if not exists relief text check (relief in ('none', 'helped', 'some', 'no'));

-- 2) Optional extra signs (useful for PCOS / PCOD and the luteal phase).
alter table public.daily_logs add column if not exists extras text[] not null default '{}'
  check (extras <@ array['acne', 'hair_growth', 'hair_thinning', 'bloating', 'headache', 'poor_sleep']::text[]);

-- 3) Seller photos: a private storage bucket (only you see it in the dashboard) and up to 4 photo paths per enquiry.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('seller-uploads', 'seller-uploads', false, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

alter table public.seller_enquiries add column if not exists images text[] not null default '{}' check (cardinality(images) <= 4);

drop function if exists public.seller_enquiry_submit(text, text, text, text, text, text, text, text, text);
create or replace function public.seller_enquiry_submit(
  p_name text, p_company text, p_email text, p_phone text, p_website text,
  p_category text, p_product text, p_certifications text, p_message text, p_images text[] default '{}'
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from seller_enquiries where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'busy';
  end if;
  if (select count(*) from seller_enquiries where lower(email) = lower(trim(p_email)) and created_at > now() - interval '1 day') >= 3 then
    raise exception 'too_many';
  end if;
  -- Only paths the app itself wrote (enquiries/<uuid>/<n>.<ext>) are accepted.
  if exists (select 1 from unnest(coalesce(p_images, '{}')) as x
             where x !~ '^enquiries/[0-9a-f-]{36}/[0-3]\.(jpg|png|webp)$') then
    raise exception 'bad_image';
  end if;
  insert into seller_enquiries (name, company, email, phone, website, category, product, certifications, message, images)
  values (trim(p_name), trim(p_company), lower(trim(p_email)), nullif(trim(p_phone), ''), nullif(trim(p_website), ''),
          p_category, trim(p_product), nullif(trim(p_certifications), ''), nullif(trim(p_message), ''), coalesce(p_images, '{}'));
end $$;

revoke all on function public.seller_enquiry_submit(text, text, text, text, text, text, text, text, text, text[]) from public;
grant execute on function public.seller_enquiry_submit(text, text, text, text, text, text, text, text, text, text[]) to anon, authenticated;
