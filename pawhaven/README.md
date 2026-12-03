# Janice Pet Heaven

Website and admin panel for Janice Pet Heaven: French Bulldog, Cavapoo and
Poodle puppies, delivered to all 50 states. Built with Next.js 15, Prisma,
Neon Postgres and Cloudflare R2.

## Run locally

```bash
npm ci
npx prisma generate
npm run dev                      # http://localhost:3000
```

Settings live in `.env` (gitignored; both Next.js and the Prisma CLI read it).

## Database (Neon)

`DATABASE_URL` is the pooled connection the app uses; `DIRECT_URL` is the
direct one (same URL without `-pooler`) that `prisma migrate` uses:

```bash
npx prisma migrate deploy
```

The live-chat tables are not in the migrations. On a new database, also run
`prisma/sql/chat-tables.sql` once (it is idempotent):

```bash
npx prisma db execute --file prisma/sql/chat-tables.sql --schema prisma/schema.prisma
```

Create or reset an admin login (password: 12+ characters):

```bash
npm run admin:password -- admin@janicepetheaven.com 'a-long-passphrase'
```

## Environment variables

| Var | Needed for |
|---|---|
| `DATABASE_URL` | Neon pooled connection string (app) |
| `DIRECT_URL` | Neon direct connection string (migrations) |
| `NEXT_PUBLIC_SITE_URL` | Public origin, e.g. `https://janicepetheaven.com` (sitemap, canonical, OG, schema) |
| `NEXT_PUBLIC_SITE_NAME` | Display name in the RSS feed |
| `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` | Pet photos and uploads (Cloudflare R2) |
| `R2_CHAT_BUCKET` | Optional private bucket for chat photos (falls back to `R2_BUCKET`) |
| `NTFY_TOPIC`, `NTFY_TOPIC_CHAT`, `NTFY_SERVER` | Phone alerts for orders/enquiries and chat (ntfy.sh) |
| `BREVO_API_KEY`, `KENNEL_FROM_EMAIL`, `KENNEL_INBOX_EMAIL`, `KENNEL_ACCOUNT_NAME` | Transactional email (Brevo) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Spam protection on forms (Cloudflare Turnstile); skipped when unset |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limiting (falls back to in-memory) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Search Console / Bing Webmaster ownership tags |
| `CRON_SECRET`, `INDEXNOW_KEY` | Scheduled jobs and IndexNow pings |

## Business details

Name, domain and default emails are in `src/lib/kennel.ts`. Licence numbers,
phone, street address, town/state and social profiles are entered in
**Admin → Settings**. Until a value is saved it is left off every page, email,
PDF and structured-data block — nothing placeholder is ever published. The
town and state also switch on the location wording ("raised at home in …")
across the site.

## Deploy (Vercel)

1. Import the GitHub repo into Vercel; set the root directory to `pawhaven`.
2. Add the environment variables above (Production + Preview).
3. `vercel.json` builds with `prisma generate && prisma migrate deploy && next build`,
   so both `DATABASE_URL` and `DIRECT_URL` must be set in Vercel.
4. Point the domain at Vercel and set `NEXT_PUBLIC_SITE_URL` to it.
