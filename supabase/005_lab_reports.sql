-- Careline 005: lab reports. Values she confirmed, and (only if she ticks the box) the original file.
-- Run once in Supabase → SQL Editor, after 004. Safe to run again.
--
-- The report is read on her phone (on-device OCR, or a PDF's own text). Nothing is uploaded unless
-- she opts in to keeping the original. Her doctor can read both only while sharing is active.

create table if not exists public.lab_reports (
  id          uuid primary key default gen_random_uuid(),
  patient_id  uuid not null references auth.users (id) on delete cascade,
  report_date date not null check (report_date > date '2000-01-01'),
  file_path   text check (file_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$'),
  created_at  timestamptz not null default now()
);

create table if not exists public.lab_results (
  id         uuid primary key default gen_random_uuid(),
  report_id  uuid not null references public.lab_reports (id) on delete cascade,
  patient_id uuid not null references auth.users (id) on delete cascade,
  test       text not null check (test ~ '^[a-z0-9_]{1,24}$'),
  name       text not null default '' check (char_length(name) <= 60),
  value      numeric not null check (value >= 0 and value < 10000000),
  unit       text not null default '' check (char_length(unit) <= 20),
  ref_low    numeric,
  ref_high   numeric
);

create index if not exists lab_reports_patient on public.lab_reports (patient_id, report_date desc);
create index if not exists lab_results_patient on public.lab_results (patient_id);
create index if not exists lab_results_report on public.lab_results (report_id);

alter table public.lab_reports enable row level security;
alter table public.lab_results enable row level security;

drop policy if exists lab_reports_patient on public.lab_reports;
create policy lab_reports_patient on public.lab_reports for all to authenticated
  using (patient_id = auth.uid()) with check (patient_id = auth.uid());
drop policy if exists lab_reports_doctor_read on public.lab_reports;
create policy lab_reports_doctor_read on public.lab_reports for select to authenticated
  using (public.doctor_can_read(patient_id));

drop policy if exists lab_results_patient on public.lab_results;
create policy lab_results_patient on public.lab_results for all to authenticated
  using (patient_id = auth.uid())
  with check (patient_id = auth.uid()
              and exists (select 1 from public.lab_reports r where r.id = report_id and r.patient_id = auth.uid()));
drop policy if exists lab_results_doctor_read on public.lab_results;
create policy lab_results_doctor_read on public.lab_results for select to authenticated
  using (public.doctor_can_read(patient_id));

-- Private bucket for originals she chose to keep: <her id>/<report id>.<ext>, 4 MB max.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lab-reports', 'lab-reports', false, 4194304, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists lab_files_own on storage.objects;
create policy lab_files_own on storage.objects for all to authenticated
  using (bucket_id = 'lab-reports' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'lab-reports' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists lab_files_doctor_read on storage.objects;
create policy lab_files_doctor_read on storage.objects for select to authenticated
  using (bucket_id = 'lab-reports' and public.doctor_can_read(((storage.foldername(name))[1])::uuid));

-- "Delete my data" now removes report values too (the app removes her files first).
create or replace function public.delete_my_data()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  delete from public.lab_results where patient_id = auth.uid();
  delete from public.lab_reports where patient_id = auth.uid();
  delete from public.daily_logs  where patient_id = auth.uid();
  delete from public.period_logs where patient_id = auth.uid();
  delete from public.shares      where patient_id = auth.uid();
  update public.care_plans set patient_id = null, status = 'closed' where patient_id = auth.uid();
  delete from public.posts             where author_id = auth.uid();
  delete from public.replies           where author_id = auth.uid();
  delete from public.reactions         where user_id = auth.uid();
  delete from public.reports           where reporter_id = auth.uid();
  delete from public.community_members where user_id = auth.uid();
  delete from public.community_profiles where user_id = auth.uid();
  update public.communities set created_by = null where created_by = auth.uid();
  delete from public.push_subscriptions where user_id = auth.uid();
  delete from public.profiles    where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_data() from public;
grant execute on function public.delete_my_data() to authenticated;
