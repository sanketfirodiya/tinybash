# Deployment checklist — TinyBash

## Prerequisites (you provide)

- Supabase project with migration applied and Google + Phone (Twilio) enabled
- OpenAI API key with Images access
- Vercel account (`vercel login` or a deploy token)
- Domain in Route 53 (purchase/selection is outside this repo)

## Vercel

1. From the project root after `vercel login`:

```bash
npx vercel --yes
npx vercel --prod --yes
```

Or import the Git repository in the Vercel dashboard.

2. Framework preset: Next.js.
3. Environment variables (Production + Preview as needed):
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`
4. Confirm `https://<project>.vercel.app` loads.

## Supabase production auth URLs

Add redirect URLs:

- `https://<project>.vercel.app/auth/callback`
- `https://YOUR_CUSTOM_DOMAIN/auth/callback`

Site URL: `https://YOUR_CUSTOM_DOMAIN` (or the Vercel URL until DNS is ready).

Enable Google + Phone (Twilio) providers.

Run `supabase/migrations/001_initial.sql` on the production project if not already applied.

## Route 53 custom domain

Keep Route 53 as the authoritative DNS for the domain.

1. Vercel → Project → Settings → Domains → Add `yourdomain.com` (and `www` if desired).
2. Copy the exact records Vercel requests (also available via `vercel domains inspect yourdomain.com`).
3. In the Route 53 hosted zone, create:
   - **Apex (`yourdomain.com`)**: `A` record to Vercel’s target (commonly `76.76.21.21` — confirm in Vercel).
   - **`www`**: `CNAME` to the Vercel CNAME target shown in the dashboard.
4. Remove conflicting records that point elsewhere.
5. Wait for propagation, then verify:
   - HTTPS certificate issued in Vercel
   - Landing page loads on the custom domain
   - Host Google / magic-link callbacks succeed
   - Guest phone OTP still returns to `/i/[slug]`

Do **not** switch nameservers to Vercel if you want Route 53 to remain authoritative — only create the A/CNAME records Vercel asks for.
