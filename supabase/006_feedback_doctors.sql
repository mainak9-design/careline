-- Careline 006: quick feedback, hospitals, approved gynaecologists and access requests.
-- Run once in Supabase → SQL Editor, after 001–005. Safe to run again.
--
--   * feedback: anyone signed in can ADD their own; nobody can read it from the app.
--     The admin console reads it on the server with the service-role key.
--   * hospitals / approved_doctors: written only by the admin console (service role).
--   * Only an approved gynaecologist (matched on her sign-in email) can create a doctor
--     profile or create follow-up plans. The database checks this, not just the screens.
--
-- IMPORTANT: doctors who signed up before this file ran keep their profile, but can only create
-- new plans once the admin adds their email in /admin/doctors.

-- ---------------------------------------------------------------- feedback

create table if not exists public.feedback (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  role       text not null check (role in ('patient', 'doctor')),
  rating     smallint not null check (rating between 1 and 5),
  reasons    text[] not null default '{}' check (
    cardinality(reasons) <= 8 and reasons <@ array[
      'slow_logging', 'hard_to_find', 'voice', 'reminders', 'too_many_steps', 'slow_crash', 'other',
      'invite', 'summary', 'pdf'
    ]::text[]
  ),
  note       text check (char_length(note) <= 500),
  page       text check (char_length(page) <= 120),
  created_at timestamptz not null default now()
);
create index if not exists feedback_created on public.feedback (created_at desc);

alter table public.feedback enable row level security;

-- Counted outside RLS (nobody can select feedback), for the flood guard below.
create or replace function public.my_feedback_today()
returns bigint language sql stable security definer set search_path = public as $$
  select count(*) from public.feedback where user_id = auth.uid() and created_at > now() - interval '1 day';
$$;
revoke all on function public.my_feedback_today() from public;
grant execute on function public.my_feedback_today() to authenticated;

drop policy if exists feedback_insert on public.feedback;
create policy feedback_insert on public.feedback for insert to authenticated
  with check (user_id = auth.uid() and public.my_feedback_today() < 10);  -- 10 a day per person
-- No select/update/delete policies on purpose.

-- ---------------------------------------------------------------- hospitals and approved doctors

create table if not exists public.hospitals (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 2 and 120),
  city       text not null check (char_length(city) between 2 and 60),
  address    text check (char_length(address) <= 200),
  phone      text check (char_length(phone) <= 20),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.approved_doctors (
  id              uuid primary key default gen_random_uuid(),
  email           text not null unique check (email = lower(email) and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  full_name       text not null check (char_length(full_name) between 2 and 80),
  registration_no text not null check (char_length(registration_no) between 3 and 40),
  hospital_id     uuid references public.hospitals (id) on delete set null,
  phone           text check (char_length(phone) <= 20),
  active          boolean not null default true,
  created_at      timestamptz not null default now()
);

alter table public.hospitals        enable row level security;
alter table public.approved_doctors enable row level security;
-- No policies: the app reads these only through the functions below, or the admin console.

-- A doctor asks to be approved (from onboarding, when her email isn't on the list yet).
create table if not exists public.doctor_requests (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  email           text not null check (char_length(email) <= 160),
  full_name       text not null check (char_length(full_name) between 2 and 80),
  registration_no text not null check (char_length(registration_no) between 3 and 40),
  clinic          text not null check (char_length(clinic) between 2 and 120),
  city            text not null check (char_length(city) between 2 and 60),
  status          text not null default 'new' check (status in ('new', 'approved', 'declined')),
  created_at      timestamptz not null default now()
);
alter table public.doctor_requests enable row level security;
drop policy if exists doctor_requests_own on public.doctor_requests;
create policy doctor_requests_own on public.doctor_requests for select to authenticated
  using (user_id = auth.uid());
drop policy if exists doctor_requests_insert on public.doctor_requests;
create policy doctor_requests_insert on public.doctor_requests for insert to authenticated
  with check (user_id = auth.uid() and email = lower(coalesce(auth.jwt() ->> 'email', '')) and status = 'new');

-- ---------------------------------------------------------------- helpers

-- Is the signed-in user's email on the approved list?
create or replace function public.is_approved_doctor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.approved_doctors a
    where a.active and a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- What onboarding shows an approved doctor (her own record only).
create or replace function public.my_doctor_approval()
returns table (full_name text, registration_no text, hospital text, city text)
language sql stable security definer set search_path = public as $$
  select a.full_name, a.registration_no, h.name, h.city
  from public.approved_doctors a
  left join public.hospitals h on h.id = a.hospital_id
  where a.active and a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  limit 1;
$$;

-- Doctors must be approved to act as doctors (used by the care_plans policy from schema.sql).
create or replace function public.is_doctor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'doctor')
     and public.is_approved_doctor();
$$;

-- A doctor profile can only be created by an approved email.
drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles for insert to authenticated
  with check (id = auth.uid() and (role = 'patient' or public.is_approved_doctor()));
-- ...and nobody can switch an existing profile to doctor without approval.
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and (role = 'patient' or public.is_approved_doctor()));

revoke all on function public.is_approved_doctor() from public;
revoke all on function public.my_doctor_approval() from public;
grant execute on function public.is_approved_doctor() to authenticated;
grant execute on function public.my_doctor_approval() to authenticated;
