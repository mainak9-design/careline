# Careline

**Your symptom history, ready for your follow-up.**

Careline is a web app for women whose gynaecologist has asked them to track symptoms until the next visit.
She logs pain, flow, mood and energy in about ten seconds a day; her doctor gets a one-screen summary before the follow-up.

Built for the Week 5 women's-health case study (C9). PRD: `Careline_PRD_v3.docx` in the parent folder (section 0A lists everything added since v2).

Live: https://careline-pink.vercel.app · Demo (no sign-in): https://careline-pink.vercel.app/demo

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
| Downloads a one-page PDF summary | Adds period details (pad/cup changes, clots, pain relief) and extra signs (acne, hair, bloating…) |
| Sees a "large clots" flag when it applies | Gets early rewards: first-pattern progress, "your first week", "your period, in numbers" |
| Sees her lab values next to her pebbles, in the summary and the PDF | Adds a lab report (photo or PDF): read on her phone, she checks the values, keeps the original only if she ticks the box |
| | Says or types how she feels ("pain seven, heavy flow, tired"); the log fills in for her to check before saving |

Also for patients: anonymous **Community** (posts, replies, "me too", reports, Question of the week), **Learn** (explainers and trusted videos, NHS-sourced "why" notes), daily **reminders** (web push or a calendar file), and a **Shop** shelf (coming soon; vendors verified and products tested before listing) with a seller enquiry form that takes up to 4 private photos.

## Stack (all free tiers)

- **Next.js 16** (App Router, Server Actions, `proxy.ts`) + TypeScript
- **Tailwind CSS 4**, **Motion** for animation, **Hugeicons** (free Stroke Rounded)
- **Supabase**: Postgres with Row Level Security + Google sign-in
- **PostHog** product analytics (optional; events carry no health data)
- **Vercel** hosting, **GitHub** source
- **Web Speech API** (browser speech-to-text) for voice logging in English, Hindi, Tamil, Telugu, Bengali and Malayalam, parsed by fixed rules (`src/lib/voice.ts`, word lists in `src/lib/voice-lexicon.ts`)
- **Tesseract.js** (on-device OCR) and **pdf.js** (PDF text) to read lab reports in the browser; no AI service, no API key

Design language: **Pebble** — warm canvas, one idea per screen, quiet type, tactile pebbles, a moon companion,
blur-in / count-up / spring motion, calm zones with no motion on warnings and consent.

## Setup

You need free accounts on Supabase, Google Cloud, Vercel and (optionally) PostHog.
**Keys go from one dashboard to another — never paste them into chat or commit them.**

### 1. Supabase database

1. Create a project at [supabase.com](https://supabase.com) (region: Mumbai).
2. **SQL Editor → New query**, run each file once, in order:
   1. [`supabase/schema.sql`](supabase/schema.sql): core tables, RLS, join/share/delete
   2. [`supabase/002_community_reminders.sql`](supabase/002_community_reminders.sql): community and reminders
   3. [`supabase/003_shop.sql`](supabase/003_shop.sql): seller enquiries
   4. [`supabase/004_richer_logs_seller_photos.sql`](supabase/004_richer_logs_seller_photos.sql): period details, extra signs, private `seller-uploads` bucket
   5. [`supabase/005_lab_reports.sql`](supabase/005_lab_reports.sql): lab report values, private `lab-reports` bucket (originals she chose to keep)
   6. [`supabase/006_feedback_doctors.sql`](supabase/006_feedback_doctors.sql): quick feedback, hospitals, approved gynaecologists, doctor access requests.
      **After this runs, only approved emails can be doctors.** Add existing doctors in `/admin/doctors` or they can't create new plans.

   Each file is safe to run again.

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

### 2b. Facebook sign-in

1. [developers.facebook.com](https://developers.facebook.com/apps) → **Create app** → *Authenticate and request data from users with Facebook Login*.
2. **Facebook Login → Settings**: Valid OAuth Redirect URIs = the Supabase callback URL (same one as Google).
3. **App settings → Basic**: add the Privacy Policy URL (`https://<your-app>/privacy`), Terms URL and a data deletion URL; copy the **App ID** and **App secret**.
4. Supabase → **Authentication → Sign In / Providers → Facebook** → enable, paste App ID and secret, save.
5. Switch the Meta app to **Live** so people other than you can sign in. Basic login (`email`, `public_profile`) needs no app review.

Doctors are matched by email, so a doctor who uses Facebook needs an email on that Facebook account.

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
`summary_reviewed`, `data_deleted`, `feedback_sent`, `friend_invited`, plus community (`post_created`, `content_reported`, `qotw_answer`…), reminders
(`reminder_on`, `reminder_calendar`), `pdf_downloaded` and shop (`shop_viewed`, `shop_link_opened`, `seller_enquiry_sent`) and lab reports (`report_scanned`, `report_saved`, `report_deleted`; counts only, never values).
Anonymous id and role only; autocapture and session recording are off. Full list: `src/lib/analytics.ts`.

## Security model

- Row Level Security on every table: a patient reads and writes only her own rows.
- A doctor can read a patient's logs **only while an active share exists** for that doctor (checked in the database, not the UI).
- Joining, sharing changes and data deletion run through `security definer` functions, so nobody can repoint a share.
- Invite codes: 6 characters, single use, expire after 7 days.
- Lab reports are read on her device (OCR or the PDF's own text); only the values she confirms are sent. The original is uploaded only if she ticks the consent box, to a private bucket her doctor can open only while sharing is active (60-second signed links). Careline uses the lab's own printed range and adds none of its own.

## Project map

```
supabase/schema.sql         tables, RLS policies, join/share/delete functions
src/proxy.ts                session refresh + sign-in gate
src/app/actions.ts          all writes, validated on the server
src/lib/cycle.ts            next-period estimate, cycle comparison, warning-sign rules
src/app/patient/*           home, log sheet, timeline, sharing & data
src/app/doctor/*            follow-ups, new plan + invite, patient summary + review
src/lib/early.ts            early rewards (first week, period in numbers, pattern progress)
src/lib/community-prompts.ts  Question of the week, count thresholds
src/app/shop/*              shop shelf and seller enquiry form (photo upload)
src/app/api/reminder        daily reminder as a calendar (.ics) file
src/lib/labs.ts             lab tests, report text reader, misread checks, values next to pebbles
src/app/patient/reports/*   add a report (on-device OCR / PDF), check values, consent to keep the original
src/components/*            Pebble design system: pebbles, moon, motion, cards, LogoMark, journey women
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
3. **Reminders** run from `vercel.json` crons at 09:00 and 20:00 IST. On iPhone they need the app added to the Home Screen (iOS 16.4+); the card shows those steps, and `/api/reminder?slot=evening|morning` gives a calendar reminder that works on any phone.
4. **Phone view for live demos:** open `/phone` in a desktop browser (e.g. `/phone?src=/demo/patient`).
5. **Demo states:** `/demo/patient` (returning, Ananya), `?state=new` (first day), `?state=week` (eight days in, early rewards).

## Admin console, feedback and WhatsApp invites

- **Admin console** at `/admin`: Overview (people, activity, feedback, last 14 days, analytics links), Users, Feedback,
  Gynaecologists (approve requests, add or switch off doctors) and Hospitals. Set `ADMIN_EMAILS` (comma-separated) and
  `SUPABASE_SERVICE_ROLE_KEY` in Vercel. Anyone else gets a 404. The console shows account details and counts only,
  never health values, and never who wrote a community post.
- **Doctor approval:** after `006`, onboarding lets an email be a doctor only if it's in `/admin/doctors`. Others send a
  request (name, registration, clinic, city) that appears at the top of that page.
- **Quick feedback:** the Feedback button in the header (patients and doctors) and a one-time prompt after the 5th log:
  stars, then "what got in the way?" chips, optional note. 5 stars sends in one tap.
- **WhatsApp:** the doctor can type the patient's number on the invite page to open her chat directly (never saved);
  patients can invite a friend from home or Sharing & data (the message says nothing about her health).
- **Google Analytics (optional):** create a GA4 property, then set `NEXT_PUBLIC_GA_ID` (`G-…`). Page views have invite
  codes and ids scrubbed, Google signals and ad personalisation are off, and `/admin` is never tracked.
- **Phone + OTP sign-in:** not built. It needs a paid SMS provider in Supabase (Twilio, MessageBird, Vonage or Textlocal).

## Before real users

Still needs people, not code: a gynaecologist reviews the health text (then set `CLINICAL_REVIEW` in `src/lib/review.ts`),
a lawyer reviews `/privacy` and `/terms` and the `.example` emails are replaced, a community moderator is named,
and shop vendors are verified before any item is listed.
