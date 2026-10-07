# TinyBash

Beautiful birthday invites for little humans.

## Stack

- Next.js App Router + TypeScript + Tailwind CSS
- Supabase (Auth, Postgres, Storage, RLS)
- OpenAI Images for policy-safe poster artwork
- Vercel deploy + AWS Route 53 for custom DNS

## Features (MVP)

- Host sign-in with Google or email magic link
- Create and edit birthday invites (live as soon as they’re created)
- Invite co-hosts by email (they sign in and see the party on their dashboard)
- Settings: guest-list visibility
- AI poster artwork inspired by the party theme (original art only)
- Public invite pages at `/i/[slug]`
- Guest RSVP by email, with a private update link in a confirmation email

## Local setup

1. Copy env file:

```bash
cp .env.example .env.local
```

2. Create a Supabase project and paste URL + anon + service role keys into `.env.local`.

3. In the Supabase SQL editor, run [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql) once on a new project. For existing projects, also run [`supabase/migrations/002_cohosts.sql`](supabase/migrations/002_cohosts.sql).

4. Enable Auth providers in Supabase:
   - **Google** OAuth (add authorized redirect `https://YOUR_PROJECT.supabase.co/auth/v1/callback`)
   - Redirect URLs (Authentication → URL Configuration), one per line:
     `http://localhost:3002/auth/callback`
     `https://tiny-bash.com/auth/callback`
     Site URL can stay `https://tiny-bash.com`. Localhost must be listed or Google login sends you to production.

5. Add an OpenAI API key with Images access.

6. For address autocomplete, add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` from Google Cloud. Enable **Maps JavaScript API** and **Places API (New)**. Restrict the key to `http://localhost:3002/*`.

7. For RSVP confirmation emails, add `RESEND_API_KEY` and `RESEND_FROM` (a verified Resend sender). RSVPs still save without it; guests just won’t get the update link by email.

8. Install and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3002](http://localhost:3002). TinyBash uses port 3002 so it can run alongside Hammr (web 3000, backend 3001).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (artwork prompts, times, RSVP limits) |

## Deploy to Vercel

1. Push this repo and import it in Vercel.
2. Set the same environment variables as `.env.example`.
3. Set `NEXT_PUBLIC_APP_URL` to your production URL.
4. Add the production auth callback URL in Supabase.
5. Deploy.

### Custom domain with Route 53

1. In Vercel → Project → Settings → Domains, add `yourdomain.com` (and optionally `www`).
2. Run `vercel domains inspect yourdomain.com` (or use the dashboard) to get the exact DNS records.
3. In AWS Route 53, keep your hosted zone authoritative and create:
   - Apex: `A` / alias record to the value Vercel shows (often `76.76.21.21`, confirm for your project)
   - `www`: `CNAME` to the Vercel target shown in the dashboard
4. Wait for DNS propagation, then confirm HTTPS and that Google / magic-link callbacks use the custom domain.

Domain purchase and Resend / OpenAI / Supabase credentials are provided by you at launch time.

## Artwork policy

Named franchises (e.g. Mickey Mouse, Thomas the Train) are converted into high-level visual traits. Generated images are original illustrations without logos or protected characters. Invite title / date / venue are overlaid as accessible HTML, not baked into the image.

## Project layout

```
src/app/                 # Routes (dashboard, invite, auth, API)
src/components/          # UI
src/lib/                 # Supabase, validation, artwork, phone/time helpers
supabase/migrations/     # Schema + RLS
supabase/tests/          # pgTAP policy smoke tests
```
