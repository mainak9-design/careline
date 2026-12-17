-- Careline database schema
-- Run this once in Supabase → SQL Editor → New query → Run.
-- It is safe to re-run: every object is created only if missing or replaced.
--
-- Security model (Row Level Security everywhere):
--   * a patient reads and writes only her own rows;
--   * a doctor reads a patient's logs only while an ACTIVE share exists for that doctor;
--   * joining a plan and changing sharing go through the functions at the bottom,
--     so nobody can edit who a share points at.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- tables

create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  role            text not null check (role in ('patient', 'doctor')),
  full_name       text not null check (char_length(full_name) between 1 and 80),
  clinic          text check (char_length(clinic) <= 120),
  registration_no text check (char_length(registration_no) <= 40),
  is_adult        boolean not null default false,
  created_at      timestamptz not null default now()
);

create table if not exists public.care_plans (
  id                uuid primary key default gen_random_uuid(),
  doctor_id         uuid not null references public.profiles (id) on delete cascade,
  patient_id        uuid references public.profiles (id) on delete set null,
  patient_label     text not null check (char_length(patient_label) between 1 and 40),
  track_items       text[] not null default array['pain', 'flow', 'mood', 'energy'],
  follow_up_date    date not null,
  invite_code       text not null unique check (invite_code ~ '^[A-Z2-9]{6}$'),
  invite_expires_at timestamptz not null,
  status            text not null default 'invited' check (status in ('invited', 'active', 'closed')),
  created_at        timestamptz not null default now()
);

create table if not exists public.shares (
  id         uuid primary key default gen_random_uuid(),
  plan_id    uuid not null unique references public.care_plans (id) on delete cascade,
  patient_id uuid not null references public.profiles (id) on delete cascade,
  doctor_id  uuid not null references public.profiles (id) on delete cascade,
  status     text not null check (status in ('active', 'paused', 'stopped')),
  granted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_logs (
  id         uuid primary key default gen_random_uuid(),
  patient_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  log_date   date not null check (log_date <= current_date + 1),
  pain       smallint check (pain between 0 and 10),
  flow       smallint check (flow between 0 and 10),
  mood       smallint check (mood between 0 and 10),
  energy     smallint check (energy between 0 and 10),
  signs      text[] not null default '{}',
  note       text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (patient_id, log_date)
);

create table if not exists public.period_logs (
  id         uuid primary key default gen_random_uuid(),
  patient_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  start_date date not null check (start_date <= current_date + 1),
  end_date   date check (end_date is null or end_date >= start_date),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  plan_id     uuid not null references public.care_plans (id) on delete cascade,
  doctor_id   uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  note        text check (char_length(note) <= 300),
  reviewed_at timestamptz not null default now()
);

create index if not exists daily_logs_patient_date on public.daily_logs (patient_id, log_date desc);
create index if not exists period_logs_patient_start on public.period_logs (patient_id, start_date desc);
create index if not exists care_plans_doctor on public.care_plans (doctor_id);
create index if not exists care_plans_patient on public.care_plans (patient_id);

-- ---------------------------------------------------------------- helpers (security definer, no RLS recursion)

create or replace function public.doctor_can_read(p_patient uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.shares s
    where s.patient_id = p_patient and s.doctor_id = auth.uid() and s.status = 'active'
  );
$$;

create or replace function public.is_connected(p_other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.care_plans c
    where (c.doctor_id = auth.uid() and c.patient_id = p_other)
       or (c.patient_id = auth.uid() and c.doctor_id = p_other)
  );
$$;

create or replace function public.is_doctor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'doctor');
$$;

-- ---------------------------------------------------------------- row level security

alter table public.profiles    enable row level security;
alter table public.care_plans  enable row level security;
alter table public.shares      enable row level security;
alter table public.daily_logs  enable row level security;
alter table public.period_logs enable row level security;
alter table public.reviews     enable row level security;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_connected(id));
drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles for insert to authenticated
  with check (id = auth.uid());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists plans_doctor on public.care_plans;
create policy plans_doctor on public.care_plans for all to authenticated
  using (doctor_id = auth.uid())
  with check (doctor_id = auth.uid() and public.is_doctor());
drop policy if exists plans_patient_select on public.care_plans;
create policy plans_patient_select on public.care_plans for select to authenticated
  using (patient_id = auth.uid());

drop policy if exists shares_select on public.shares;
create policy shares_select on public.shares for select to authenticated
  using (patient_id = auth.uid() or doctor_id = auth.uid());

drop policy if exists logs_patient on public.daily_logs;
create policy logs_patient on public.daily_logs for all to authenticated
  using (patient_id = auth.uid()) with check (patient_id = auth.uid());
drop policy if exists logs_doctor_read on public.daily_logs;
create policy logs_doctor_read on public.daily_logs for select to authenticated
  using (public.doctor_can_read(patient_id));

drop policy if exists periods_patient on public.period_logs;
create policy periods_patient on public.period_logs for all to authenticated
  using (patient_id = auth.uid()) with check (patient_id = auth.uid());
drop policy if exists periods_doctor_read on public.period_logs;
create policy periods_doctor_read on public.period_logs for select to authenticated
  using (public.doctor_can_read(patient_id));

drop policy if exists reviews_doctor on public.reviews;
create policy reviews_doctor on public.reviews for all to authenticated
  using (doctor_id = auth.uid())
  with check (
    doctor_id = auth.uid()
    and exists (select 1 from public.care_plans c where c.id = plan_id and c.doctor_id = auth.uid())
  );
drop policy if exists reviews_patient_select on public.reviews;
create policy reviews_patient_select on public.reviews for select to authenticated
  using (exists (select 1 from public.care_plans c where c.id = plan_id and c.patient_id = auth.uid()));

-- ---------------------------------------------------------------- functions the app calls

-- What a patient sees before joining (works before she has an account).
create or replace function public.preview_invite(p_code text)
returns table (doctor_name text, clinic text, track_items text[], follow_up_date date, state text)
language sql stable security definer set search_path = public as $$
  select d.full_name, d.clinic, c.track_items, c.follow_up_date,
         case
           when c.patient_id is not null or c.status <> 'invited' then 'used'
           when c.invite_expires_at < now() then 'expired'
           else 'ok'
         end
  from public.care_plans c
  join public.profiles d on d.id = c.doctor_id
  where c.invite_code = upper(trim(p_code));
$$;

-- A signed-in patient joins a plan; p_share decides whether sharing starts on.
create or replace function public.join_plan(p_code text, p_share boolean)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_plan public.care_plans;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'patient') then
    raise exception 'not_a_patient';
  end if;

  select * into v_plan from public.care_plans
  where invite_code = upper(trim(p_code)) for update;

  if not found then raise exception 'invalid_code'; end if;
  if v_plan.patient_id is not null or v_plan.status <> 'invited' then raise exception 'used_code'; end if;
  if v_plan.invite_expires_at < now() then raise exception 'expired_code'; end if;
  if v_plan.doctor_id = auth.uid() then raise exception 'own_plan'; end if;

  update public.care_plans set patient_id = auth.uid(), status = 'active' where id = v_plan.id;
  insert into public.shares (plan_id, patient_id, doctor_id, status)
  values (v_plan.id, auth.uid(), v_plan.doctor_id, case when p_share then 'active' else 'paused' end);
  return v_plan.id;
end;
$$;

-- The patient turns sharing on, pauses it, or stops it.
create or replace function public.set_share_status(p_plan uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_status not in ('active', 'paused', 'stopped') then raise exception 'bad_status'; end if;
  update public.shares set status = p_status, updated_at = now()
  where plan_id = p_plan and patient_id = auth.uid();
  if not found then raise exception 'no_share'; end if;
end;
$$;

-- The patient deletes all of her health data and leaves her plans.
create or replace function public.delete_my_data()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  delete from public.daily_logs  where patient_id = auth.uid();
  delete from public.period_logs where patient_id = auth.uid();
  delete from public.shares      where patient_id = auth.uid();
  update public.care_plans set patient_id = null, status = 'closed' where patient_id = auth.uid();
  delete from public.profiles    where id = auth.uid();
end;
$$;

revoke all on function public.preview_invite(text) from public;
revoke all on function public.join_plan(text, boolean) from public;
revoke all on function public.set_share_status(uuid, text) from public;
revoke all on function public.delete_my_data() from public;
grant execute on function public.preview_invite(text) to anon, authenticated;
grant execute on function public.join_plan(text, boolean) to authenticated;
grant execute on function public.set_share_status(uuid, text) to authenticated;
grant execute on function public.delete_my_data() to authenticated;
