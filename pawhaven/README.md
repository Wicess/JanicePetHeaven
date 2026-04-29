# AdoptSphere

A modern dog adoption platform — search, apply, meet, adopt, foster, donate, shop. Built with Next.js, Prisma, and Neon Postgres.

## Run locally

```bash
npm install
cp .env.example .env.local      # then set DATABASE_URL
cp .env.example .env             # Prisma CLI reads .env
npm run db:migrate               # apply schema to your database
npm run db:seed                  # load demo content
npm run dev                      # http://localhost:3000
```

Sign in to the demo as **`admin@adoptsphere.local`** to access the admin dashboard at `/admin`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Production server (after `build`) |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:deploy` | Apply migrations in production |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:seed` | Seed demo content |

## Environment variables

Copy `.env.example` to both `.env` (for the Prisma CLI) and `.env.local` (for Next.js runtime).

| Var | Required | Notes |
|---|---|---|
| `DATABASE_URL` | yes | Neon Postgres pooled URL |
| `NEXT_PUBLIC_SITE_URL` | yes | Public origin (e.g. `https://adoptsphere.org`) — used by sitemap, OG, JSON-LD |
| `NEXT_PUBLIC_SITE_NAME` | no | Display name; defaults to `AdoptSphere` |

## Deploy to Vercel

1. Push the repo to GitHub.
2. Create a Vercel project and connect the repo.
3. Add the env vars above to the Vercel project.
4. Vercel will run the build command in `vercel.json`:
   - `prisma generate && prisma migrate deploy && next build`
5. Set `NEXT_PUBLIC_SITE_URL` to your production domain.

The repo includes:
- `vercel.json` with security headers and cache rules
- `app/sitemap.ts` (live sitemap from DB)
- `app/robots.ts`
- `app/feed.xml/route.ts` (RSS for the journal)
- `app/manifest.ts` (PWA manifest)
- `app/icon.tsx`, `app/apple-icon.tsx` (auto-generated icons)
- `app/opengraph-image.tsx` and per-route variants for `/adopt/[slug]`, `/blog/[slug]`, `/events/[slug]`, `/shop/[slug]` (dynamic OG cards via `next/og`)

## SEO

US-targeted metadata baseline lives in `src/lib/seo.ts`:
- Title template, default description, US English locale
- OpenGraph + Twitter Card defaults (the canonical OG image is generated at `/opengraph-image`)
- JSON-LD: `NGO` / `AnimalShelter` / `Organization` + `WebSite` (with `SearchAction`) injected on every page
- Geo meta tags (`geo.region`, `geo.placename`, `ICBM`) for the org's Texas address
- Per-page `generateMetadata` on dynamic routes (pets, posts, products, events) with rich OG images

## Auth

Demo build uses cookie-backed sessions in `src/lib/auth.ts` — sign-in just verifies email format. Production should swap in Auth.js (NextAuth) with magic-link or Google OAuth; the schema and routes are ready for it.

## Stripe / Email

Donations and orders use the same DB shape Stripe expects. To go live:
- Replace the demo `placeOrder` and `donate` actions with Stripe Checkout sessions.
- Wire Resend (or any nodemailer transport) inside the existing actions to send transactional email.
