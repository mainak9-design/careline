# Careline

**Your symptom history, ready for your follow-up.**

Careline is a web app for women whose gynaecologist has asked them to track symptoms until the next visit.
She logs pain, flow, mood and energy in about ten seconds a day; her doctor gets a one-screen summary before the follow-up.

Built for the Week 5 women's-health case study (C9). PRD: `Careline_PRD_v2.docx` in the parent folder.

> Careline is a symptom diary, not medical advice. It never diagnoses. Warning-sign wording must be reviewed by a
> qualified clinician before any real use. **Use synthetic data only.**

## What it does

| Doctor | Patient |
| --- | --- |
| Signs in with Google | Signs in with Google, confirms 18+ |
| Creates a follow-up plan (what to track, follow-up date) | Joins with the invite link or 6-character code |
| Shares the invite on WhatsApp | Chooses whether to share (off by default) |
| Sees follow-ups, soonest first, with warning-sign counts | Logs four "pebbles" (0–10), warning signs and a note |
| Opens a one-screen summary: warning signs, this cycle vs last, day by day | Logs periods; sees cycle day, next-period estimate, timeline |
| Marks it reviewed, with an optional note | Sees "Dr … reviewed your log"; pauses, stops, downloads or deletes her data |

## Stack (all free tiers)

- **Next.js 16** (App Router, Server Actions, `proxy.ts`) + TypeScript
- **Tailwind CSS 4**, **Motion** for animation, **Hugeicons** (free Stroke Rounded)
- **Supabase**: Postgres with Row Level Security + Google sign-in
- **PostHog** product analytics (optional; events carry no health data)
- **Vercel** hosting, **GitHub** source

Design language: **Pebble** — warm canvas, one idea per screen, quiet type, tactile pebbles, a moon companion,
blur-in / count-up / spring motion, calm zones with no motion on warnings and consent.

## Setup

You need free accounts on Supabase, Google Cloud, Vercel and (optionally) PostHog.
**Keys go from one dashboard to another — never paste them into chat or commit them.**

### 1. Supabase database

1. Create a project at [supabase.com](https://supabase.com) (region: Mumbai).
2. **SQL Editor → New query**, paste all of [`supabase/schema.sql`](supabase/schema.sql), **Run**.

### 2. Google sign-in

1. Supabase → **Authentication → Sign In / Providers → Google** → enable it and copy the **Callback URL**
   (`https://<project>.supabase.co/auth/v1/callback`).
2. [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services → OAuth consent screen**: External, app name *Careline*.
3. **Credentials → Create credentials → OAuth client ID → Web application**:
   - Authorized JavaScript origins: `http://localhost:3000` and your Vercel URL
   - Authorized redirect URI: the Supabase callback URL from step 1
4. Copy the Google **Client ID** and **Client secret** into the Supabase Google provider and save.
5. Supabase → **Authentication → URL Configuration**:
   - Site URL: your Vercel URL
   - Redirect URLs: `http://localhost:3000/**` and `https://<your-app>.vercel.app/**`

### 3. Run locally

```bash
cp .env.example .env.local   # then fill it from Supabase → Project Settings → API
npm install
npm run dev                  # http://localhost:3000
```

### 4. Deploy on Vercel

1. [vercel.com/new](https://vercel.com/new) → import this GitHub repo.
2. Add the environment variables from `.env.example` (same values as `.env.local`).
3. Deploy, then add the Vercel URL to Google (origins) and Supabase (Site URL, Redirect URLs).

### 5. Analytics (optional)

Create a PostHog project and add `NEXT_PUBLIC_POSTHOG_KEY` (and `NEXT_PUBLIC_POSTHOG_HOST`) in `.env.local` and Vercel.
Without a key, analytics stays off. Events: `signed_in`, `role_selected`, `plan_created`, `invite_shared`,
`invite_accepted`, `sharing_*`, `log_saved`, `period_saved`, `timeline_viewed`, `summary_opened`,
`summary_reviewed`, `data_deleted` — anonymous id and role only; autocapture and session recording are off.

## Security model

- Row Level Security on every table: a patient reads and writes only her own rows.
- A doctor can read a patient's logs **only while an active share exists** for that doctor (checked in the database, not the UI).
- Joining, sharing changes and data deletion run through `security definer` functions, so nobody can repoint a share.
- Invite codes: 6 characters, single use, expire after 7 days.

## Project map

```
supabase/schema.sql         tables, RLS policies, join/share/delete functions
src/proxy.ts                session refresh + sign-in gate
src/app/actions.ts          all writes, validated on the server
src/lib/cycle.ts            next-period estimate, cycle comparison, warning-sign rules
src/app/patient/*           home, log sheet, timeline, sharing & data
src/app/doctor/*            follow-ups, new plan + invite, patient summary + review
src/components/*            Pebble design system: pebbles, moon, motion, cards
```

## Test checklist (PRD section 13)

T1 invite created · T2 expired code rejected · T3 pain ≥8 on two days flags · T4 paused sharing hides data (API) ·
T5 invalid inputs rejected · T6 estimate hidden until 2 periods · T7 reviewed badge · T8 reduced motion ·
T9 data present on another device · T10 five-person usability run.

## Community, Learn, reminders and PDF summary

1. **Database:** run `supabase/002_community_reminders.sql` once in Supabase → SQL Editor (after `schema.sql`).
2. **Env vars** (in `.env.local` and Vercel → Settings → Environment Variables):
   `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`.
   Generate VAPID keys with `npx web-push generate-vapid-keys`. Never commit them.
3. **Reminders** run from `vercel.json` crons at 09:00 and 20:00 IST. On iPhone they need the app added to the Home Screen (iOS 16.4+).
4. **Phone view for live demos:** open `/phone` in a desktop browser (e.g. `/phone?src=/demo/patient`).
