-- Careline migration 002: anonymous moderated community + reminders.
-- Run once in Supabase → SQL Editor, after schema.sql. Safe to re-run.
--
-- Privacy model
--   * Community tables have RLS ON and NO policies: nobody reads or writes them directly.
--   * Every read/write goes through the security-definer functions below, which never
--     return user ids. Posts show a pseudonym ("QuietPebble42") only, so a doctor who
--     knows a patient's account id still can't find her posts.
--   * Patients (18+) only. Doctors have no community access.
-- Moderation
--   * Links, phone numbers and emails are refused (spam, and protects anonymity).
--   * A small blocked-word list is refused.
--   * Posts that mention warning signs or self-harm are marked needs_care: the app shows
--     urgent-help information under them.
--   * 3 reports from different people hide a post or reply automatically.
--   * Rate limits: 10 posts, 40 replies and 2 new communities per person per day.

create extension if not exists pgcrypto;

-- ---------- tables ----------
create table if not exists public.community_profiles (
  user_id    uuid primary key references auth.users on delete cascade,
  handle     text not null unique check (handle ~ '^[A-Za-z0-9]{3,24}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.communities (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{3,48}$'),
  name        text not null check (char_length(name) between 3 and 40),
  description text not null default '' check (char_length(description) <= 160),
  emoji_metric text not null default 'mood' check (emoji_metric in ('pain','flow','mood','energy')),
  created_by  uuid references auth.users on delete set null,
  is_official boolean not null default false,
  status      text not null default 'live' check (status in ('live','hidden')),
  created_at  timestamptz not null default now()
);

create table if not exists public.community_members (
  community_id uuid not null references public.communities on delete cascade,
  user_id      uuid not null references auth.users on delete cascade,
  joined_at    timestamptz not null default now(),
  primary key (community_id, user_id)
);

create table if not exists public.posts (
  id            uuid primary key default gen_random_uuid(),
  community_id  uuid not null references public.communities on delete cascade,
  author_id     uuid references auth.users on delete cascade,   -- null = Careline team
  author_handle text not null,
  body          text not null check (char_length(body) between 2 and 1000),
  needs_care    boolean not null default false,
  status        text not null default 'visible' check (status in ('visible','hidden')),
  created_at    timestamptz not null default now()
);
create index if not exists posts_feed_idx on public.posts (community_id, created_at desc);

create table if not exists public.replies (
  id            uuid primary key default gen_random_uuid(),
  post_id       uuid not null references public.posts on delete cascade,
  author_id     uuid references auth.users on delete cascade,
  author_handle text not null,
  body          text not null check (char_length(body) between 1 and 500),
  needs_care    boolean not null default false,
  status        text not null default 'visible' check (status in ('visible','hidden')),
  created_at    timestamptz not null default now()
);
create index if not exists replies_post_idx on public.replies (post_id, created_at);

create table if not exists public.reactions (
  post_id    uuid not null references public.posts on delete cascade,
  user_id    uuid not null references auth.users on delete cascade,
  kind       text not null check (kind in ('metoo','hug')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, kind)
);

create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('post','reply')),
  target_id   uuid not null,
  reporter_id uuid not null references auth.users on delete cascade,
  reason      text not null default '' check (char_length(reason) <= 200),
  created_at  timestamptz not null default now(),
  unique (target_type, target_id, reporter_id)
);

alter table public.community_profiles enable row level security;
alter table public.communities        enable row level security;
alter table public.community_members  enable row level security;
alter table public.posts              enable row level security;
alter table public.replies            enable row level security;
alter table public.reactions          enable row level security;
alter table public.reports            enable row level security;
-- (no policies on purpose: access only through the functions below)

-- ---------- reminders (Web Push) ----------
create table if not exists public.push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users on delete cascade,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  slot       text not null default 'evening' check (slot in ('morning','evening')),
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "own push subs" on public.push_subscriptions;
create policy "own push subs" on public.push_subscriptions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- helpers ----------
create or replace function public._is_patient() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'patient' and is_adult);
$$;

create or replace function public._require_patient() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if not public._is_patient() then raise exception 'patients_only'; end if;
end; $$;

-- Refuse links, phone numbers, emails and a few slurs/abuse words.
create or replace function public._blocked(t text) returns text
language plpgsql immutable as $$
begin
  if t ~* '(https?://|www\.|\.com\b|\.in\b|\.org\b)' then return 'links'; end if;
  if t ~ '(\+?\d[\d\s-]{8,}\d)' then return 'phone'; end if;
  if t ~* '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' then return 'email'; end if;
  if t ~* '\m(fuck|bitch|slut|whore|cunt|randi|chutiya|madarchod|behenchod)\M' then return 'words'; end if;
  return null;
end; $$;

-- Mentions of warning signs or self-harm: show urgent-help information.
create or replace function public._needs_care(t text) returns boolean
language sql immutable as $$
  select t ~* '(soak|faint|passed out|pass out|severe pain|unbearable|can''t stand|suicid|kill myself|end my life|self.?harm|hurt myself|want to die|bleeding (a lot|heavily|so much)|very heavy bleeding)';
$$;

create or replace function public._handle() returns text
language plpgsql volatile security definer set search_path = public as $$
declare
  adj  text[] := array['Quiet','Gentle','Brave','Calm','Bright','Soft','Kind','Steady','Warm','Lunar','Velvet','Tidal','Honey','Misty','Amber','Rosy'];
  noun text[] := array['Pebble','Moon','River','Fern','Lotus','Cloud','Sparrow','Willow','Tide','Ember','Lily','Comet','Pearl','Meadow','Breeze','Shell'];
  h text; mine text;
begin
  select handle into mine from public.community_profiles where user_id = auth.uid();
  if mine is not null then return mine; end if;
  loop
    h := adj[1 + floor(random() * array_length(adj, 1))] || noun[1 + floor(random() * array_length(noun, 1))] || (10 + floor(random() * 89))::int;
    begin
      insert into public.community_profiles (user_id, handle) values (auth.uid(), h);
      return h;
    exception when unique_violation then
      -- try another name
    end;
  end loop;
end; $$;

-- ---------- functions the app calls ----------
create or replace function public.community_me()
returns table (handle text) language plpgsql security definer set search_path = public as $$
begin
  perform public._require_patient();
  return query select public._handle();
end; $$;

create or replace function public.community_list()
returns table (slug text, name text, description text, emoji_metric text, is_official boolean,
               member_count bigint, post_count bigint, joined boolean, last_post_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public._require_patient();
  return query
    select c.slug, c.name, c.description, c.emoji_metric, c.is_official,
      (select count(*) from public.community_members m where m.community_id = c.id),
      (select count(*) from public.posts p where p.community_id = c.id and p.status = 'visible'),
      exists (select 1 from public.community_members m where m.community_id = c.id and m.user_id = auth.uid()),
      (select max(p.created_at) from public.posts p where p.community_id = c.id and p.status = 'visible')
    from public.communities c
    where c.status = 'live'
    order by c.is_official desc, 6 desc, c.created_at;
end; $$;

create or replace function public.community_create(p_name text, p_description text, p_metric text default 'mood')
returns text language plpgsql security definer set search_path = public as $$
declare s text; why text; n int;
begin
  perform public._require_patient();
  p_name := btrim(coalesce(p_name, '')); p_description := btrim(coalesce(p_description, ''));
  if char_length(p_name) < 3 or char_length(p_name) > 40 then raise exception 'bad_name'; end if;
  if char_length(p_description) > 160 then raise exception 'bad_description'; end if;
  why := coalesce(public._blocked(p_name), public._blocked(p_description));
  if why is not null then raise exception 'blocked_%', why; end if;
  select count(*) into n from public.communities where created_by = auth.uid() and created_at > now() - interval '1 day';
  if n >= 2 then raise exception 'rate_limited'; end if;
  s := trim(both '-' from regexp_replace(lower(p_name), '[^a-z0-9]+', '-', 'g'));
  if char_length(s) < 3 then s := 'circle'; end if;
  s := left(s, 40);
  if exists (select 1 from public.communities where slug = s) then s := s || '-' || substr(md5(random()::text), 1, 5); end if;
  insert into public.communities (slug, name, description, emoji_metric, created_by)
    values (s, p_name, p_description, case when p_metric in ('pain','flow','mood','energy') then p_metric else 'mood' end, auth.uid());
  insert into public.community_members (community_id, user_id) select id, auth.uid() from public.communities where slug = s;
  perform public._handle();
  return s;
end; $$;

create or replace function public.community_join(p_slug text, p_join boolean)
returns void language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  perform public._require_patient();
  select id into cid from public.communities where slug = p_slug and status = 'live';
  if cid is null then raise exception 'not_found'; end if;
  if p_join then
    insert into public.community_members (community_id, user_id) values (cid, auth.uid()) on conflict do nothing;
    perform public._handle();
  else
    delete from public.community_members where community_id = cid and user_id = auth.uid();
  end if;
end; $$;

create or replace function public.community_feed(p_slug text default null, p_limit int default 40)
returns table (id uuid, community_slug text, community_name text, author_handle text, is_team boolean, body text,
               needs_care boolean, created_at timestamptz, metoo_count bigint, hug_count bigint, reply_count bigint,
               my_metoo boolean, my_hug boolean, is_mine boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public._require_patient();
  return query
    select p.id, c.slug, c.name, p.author_handle, p.author_id is null, p.body, p.needs_care, p.created_at,
      (select count(*) from public.reactions r where r.post_id = p.id and r.kind = 'metoo'),
      (select count(*) from public.reactions r where r.post_id = p.id and r.kind = 'hug'),
      (select count(*) from public.replies x where x.post_id = p.id and x.status = 'visible'),
      exists (select 1 from public.reactions r where r.post_id = p.id and r.kind = 'metoo' and r.user_id = auth.uid()),
      exists (select 1 from public.reactions r where r.post_id = p.id and r.kind = 'hug' and r.user_id = auth.uid()),
      coalesce(p.author_id = auth.uid(), false)
    from public.posts p join public.communities c on c.id = p.community_id
    where p.status = 'visible' and c.status = 'live'
      and (case when p_slug is null
                then exists (select 1 from public.community_members m where m.community_id = c.id and m.user_id = auth.uid())
                     or c.is_official
                else c.slug = p_slug end)
    order by p.created_at desc
    limit least(greatest(p_limit, 1), 100);
end; $$;

create or replace function public.post_create(p_slug text, p_body text)
returns table (id uuid, needs_care boolean) language plpgsql security definer set search_path = public as $$
declare cid uuid; why text; n int; h text; care boolean; new_id uuid;
begin
  perform public._require_patient();
  p_body := btrim(coalesce(p_body, ''));
  if char_length(p_body) < 2 or char_length(p_body) > 1000 then raise exception 'bad_length'; end if;
  why := public._blocked(p_body);
  if why is not null then raise exception 'blocked_%', why; end if;
  select c.id into cid from public.communities c where c.slug = p_slug and c.status = 'live';
  if cid is null then raise exception 'not_found'; end if;
  select count(*) into n from public.posts where author_id = auth.uid() and created_at > now() - interval '1 day';
  if n >= 10 then raise exception 'rate_limited'; end if;
  h := public._handle();
  insert into public.community_members (community_id, user_id) values (cid, auth.uid()) on conflict do nothing;
  care := public._needs_care(p_body);
  insert into public.posts (community_id, author_id, author_handle, body, needs_care)
    values (cid, auth.uid(), h, p_body, care) returning posts.id into new_id;
  return query select new_id, care;
end; $$;

create or replace function public.post_delete(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._require_patient();
  delete from public.posts where id = p_id and author_id = auth.uid();
end; $$;

create or replace function public.reply_list(p_post uuid)
returns table (id uuid, author_handle text, is_team boolean, body text, needs_care boolean, created_at timestamptz, is_mine boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public._require_patient();
  return query
    select r.id, r.author_handle, r.author_id is null, r.body, r.needs_care, r.created_at, coalesce(r.author_id = auth.uid(), false)
    from public.replies r join public.posts p on p.id = r.post_id
    where r.post_id = p_post and r.status = 'visible' and p.status = 'visible'
    order by r.created_at;
end; $$;

create or replace function public.reply_create(p_post uuid, p_body text)
returns table (id uuid, needs_care boolean) language plpgsql security definer set search_path = public as $$
declare why text; n int; h text; care boolean; new_id uuid;
begin
  perform public._require_patient();
  p_body := btrim(coalesce(p_body, ''));
  if char_length(p_body) < 1 or char_length(p_body) > 500 then raise exception 'bad_length'; end if;
  why := public._blocked(p_body);
  if why is not null then raise exception 'blocked_%', why; end if;
  if not exists (select 1 from public.posts where posts.id = p_post and status = 'visible') then raise exception 'not_found'; end if;
  select count(*) into n from public.replies where author_id = auth.uid() and created_at > now() - interval '1 day';
  if n >= 40 then raise exception 'rate_limited'; end if;
  h := public._handle();
  care := public._needs_care(p_body);
  insert into public.replies (post_id, author_id, author_handle, body, needs_care)
    values (p_post, auth.uid(), h, p_body, care) returning replies.id into new_id;
  return query select new_id, care;
end; $$;

create or replace function public.reply_delete(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._require_patient();
  delete from public.replies where id = p_id and author_id = auth.uid();
end; $$;

create or replace function public.react(p_post uuid, p_kind text, p_on boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._require_patient();
  if p_kind not in ('metoo','hug') then raise exception 'bad_kind'; end if;
  if p_on then
    insert into public.reactions (post_id, user_id, kind)
      select p_post, auth.uid(), p_kind where exists (select 1 from public.posts where id = p_post and status = 'visible')
      on conflict do nothing;
  else
    delete from public.reactions where post_id = p_post and user_id = auth.uid() and kind = p_kind;
  end if;
end; $$;

create or replace function public.report(p_type text, p_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform public._require_patient();
  if p_type not in ('post','reply') then raise exception 'bad_type'; end if;
  insert into public.reports (target_type, target_id, reporter_id, reason)
    values (p_type, p_id, auth.uid(), left(coalesce(p_reason, ''), 200)) on conflict do nothing;
  select count(*) into n from public.reports where target_type = p_type and target_id = p_id;
  if n >= 3 then
    if p_type = 'post' then update public.posts set status = 'hidden' where id = p_id;
    else update public.replies set status = 'hidden' where id = p_id; end if;
  end if;
end; $$;

-- Hook: what happened on my posts since I last looked.
create or replace function public.community_activity(p_since timestamptz)
returns table (new_replies bigint, new_reactions bigint, joined_count bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not public._is_patient() then
    return query select 0::bigint, 0::bigint, 0::bigint; return;
  end if;
  return query select
    (select count(*) from public.replies r join public.posts p on p.id = r.post_id
      where p.author_id = auth.uid() and r.author_id is distinct from auth.uid() and r.status = 'visible' and r.created_at > p_since),
    (select count(*) from public.reactions x join public.posts p on p.id = x.post_id
      where p.author_id = auth.uid() and x.user_id <> auth.uid() and x.created_at > p_since),
    (select count(*) from public.community_members m where m.user_id = auth.uid());
end; $$;

-- Delete my data now also removes community content and reminders.
create or replace function public.delete_my_data()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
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
end; $$;

-- Only signed-in users may call the community functions; helpers stay private.
revoke all on function public._handle(), public._require_patient(), public._is_patient() from public, anon, authenticated;
grant execute on function public.community_me(), public.community_list(), public.community_create(text, text, text),
  public.community_join(text, boolean), public.community_feed(text, int), public.post_create(text, text),
  public.post_delete(uuid), public.reply_list(uuid), public.reply_create(uuid, text), public.reply_delete(uuid),
  public.react(uuid, text, boolean), public.report(text, uuid, text), public.community_activity(timestamptz)
  to authenticated;
revoke execute on function public.community_me(), public.community_list(), public.community_create(text, text, text),
  public.community_join(text, boolean), public.community_feed(text, int), public.post_create(text, text),
  public.post_delete(uuid), public.reply_list(uuid), public.reply_create(uuid, text), public.reply_delete(uuid),
  public.react(uuid, text, boolean), public.report(text, uuid, text), public.community_activity(timestamptz)
  from anon, public;

-- ---------- official communities, each opened by a Careline team post ----------
insert into public.communities (slug, name, description, emoji_metric, is_official) values
  ('periods-and-cramps', 'Periods & cramps', 'Heavy days, painful days, and what helps.', 'pain', true),
  ('pcos-pcod', 'PCOS & PCOD', 'Irregular cycles, diagnosis, and living well with PCOS.', 'flow', true),
  ('changing-body', 'Changing body', 'Perimenopause, menopause and the years around them.', 'energy', true),
  ('mood-and-mind', 'Mood & mind', 'Low days, PMS, anxiety, and looking after yourself.', 'mood', true),
  ('waiting-for-my-visit', 'Waiting for my visit', 'Between appointments: questions to ask and what to expect.', 'mood', true)
on conflict (slug) do nothing;

insert into public.posts (community_id, author_id, author_handle, body)
select c.id, null, 'Careline team', x.body
from public.communities c
join (values
  ('periods-and-cramps', 'Welcome. This is a kind space to talk about periods. What helps you on a hard cramp day? Remember: if your usual pain relief isn''t helping, that''s worth telling your doctor.'),
  ('pcos-pcod', 'Welcome. Whether you were just diagnosed or have lived with PCOS for years, you''re in good company here. What do you wish someone had told you earlier?'),
  ('changing-body', 'Welcome. Hot flushes, poor sleep, cycles changing: share what you''re noticing and what has helped. You''re not alone in this.'),
  ('mood-and-mind', 'Welcome. Low days are real and they count. If you ever feel unsafe, call Tele-MANAS on 14416 (free, 24/7). What small thing helps you on a heavy day?'),
  ('waiting-for-my-visit', 'Welcome. Have a follow-up coming up? Share the questions you plan to ask your doctor. Others might want to ask them too.')
) as x(slug, body) on x.slug = c.slug
where not exists (select 1 from public.posts p where p.community_id = c.id and p.author_id is null);
