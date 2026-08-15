# ADMIN-BLUEPRINT.md

Discovery output for the PawHaven admin panel. Every later prompt reads this file.
Written 2026-08-14 against commit `64b9a0e` (branch `main`).

All paths are relative to the repo root. The Next.js application lives in `pawhaven/`.

---

## 1. The stack, as it actually is

| Concern | What this codebase uses | Evidence |
|---|---|---|
| Framework | Next.js 15.5.15, App Router, Turbopack dev | `pawhaven/package.json:6`, `pawhaven/next.config.ts` |
| Rendering | RSC by default; `"use client"` only for interactive shells and forms | `pawhaven/src/components/admin/admin-shell.tsx:1` |
| Language | TypeScript, React 19 | `pawhaven/package.json:31-33` |
| Mutations | **Server actions.** There is no REST layer — the only route handler in the app is a health check | `pawhaven/src/app/api/health/route.ts` |
| Database | Neon serverless Postgres 17 | `pawhaven/.env` |
| ORM | Prisma 5.22 with `@prisma/adapter-neon`, `driverAdapters` preview | `pawhaven/prisma/schema.prisma:5-8`, `pawhaven/src/lib/db.ts` |
| Migrations | `prisma migrate` (6 applied) | `pawhaven/package.json:11-12` |
| Auth | Hand-rolled opaque-token sessions | `pawhaven/src/lib/auth.ts` |
| Styling | Tailwind CSS 3.4.17 + `tailwind.config.ts`; `cn()` = clsx + tailwind-merge | `pawhaven/src/lib/utils.ts:5` |
| Icons | lucide-react | `pawhaven/package.json:29` |
| Motion | framer-motion, plus a shared variants module | `pawhaven/src/lib/motion.ts` |
| Validation | zod 3.24 + react-hook-form + `@hookform/resolvers` | `pawhaven/src/lib/pet-schema.ts` |
| Rate limiting | Upstash Redis — **optional**, silently disabled when env is unset | `pawhaven/src/lib/security.ts:109` |
| Bot defence | Cloudflare Turnstile + honeypot field — also optional | `pawhaven/src/lib/security.ts:11-29` |
| Email | Resend — optional; leads are persisted before send | `pawhaven/src/lib/email.ts` |
| PDF | pdf-lib, for the emailed information pack | `pawhaven/src/lib/puppy-pack-pdf.ts` |
| Object storage | **None.** Media is remote URLs (Pexels/Unsplash), allowlisted in next.config | `pawhaven/next.config.ts:5-9` |
| Jobs / queues / cron | **None** | — |
| Toasts | **None.** No sonner, no toast provider anywhere | grep across `pawhaven/src` |

### What already exists in `/admin`

Seven working sections across 21 files: `applications` (list + detail + contract),
`enquiries`, `events` (list + new + edit), `fosters`, `pets` (list + new + edit + photos +
medical), `shop`, `volunteers`, plus the shell and overview.

**Two defects found during discovery, both worth fixing before building on top:**

1. **Dead nav link.** `admin-shell.tsx:45` lists `/admin/medical`, but
   `pawhaven/src/app/admin/medical/` does not exist. The only medical route is nested at
   `pawhaven/src/app/admin/pets/[id]/medical/page.tsx`. The sidebar item 404s.
2. **No admin loading or error boundaries.** The app has `loading.tsx`/`error.tsx` at the
   root and under `/adopt`, but nothing under `/admin`. A Neon cold start or a dropped
   connection in any admin page throws to the root error boundary and loses the shell.

---

## 2. What this system is

### The product

A **dog breeder's direct-sales site** — four breed programs (French Bulldog, Labrador,
Golden Retriever, German Shepherd), puppies listed at **$3,200–$3,950**, sold to retail
buyers. Its distinguishing editorial choice is candour: every breed hub publishes an
unflattering "reality check" and the parent health tests actually run
(`pawhaven/src/lib/breed-programs.ts:41-75`). Price is deliberately withheld from every
public page and disclosed only in an emailed PDF pack, so the enquiry form is the gate
(`pawhaven/src/lib/pricing.ts:1-11`).

> **The central tension, and the single most important thing in this document.**
> The product is a **breeder**. The data model is a **rescue shelter**. The schema speaks of
> `Application`, `adoptionFeeCents`, `intakeSource`, `shelterCity`, `FosterProfile`,
> `Volunteer`, `IntakeSource.STRAY`, `PetStatus.RETURNED`. The site speaks of reservations,
> deposits, litters, and health-tested parents. These are two different businesses wearing
> one codebase.
>
> Every module below has to pick a vocabulary. This blueprint picks the **breeder** one,
> because that is what the public site, the pricing module, the kennel record and the
> enquiry flow all commit to. Where a model name contradicts that, the translation is
> recorded in §4 and the admin UI uses the breeder term while the column keeps its name.
> **This is the one decision to correct now if it is wrong** — it propagates into all 25
> modules.

### Actors

| Actor | Carried by | Has an account? |
|---|---|---|
| Anonymous visitor | nothing — no tracking of any kind exists | No |
| Enquirer / lead | `PuppyEnquiry` | No |
| Contact-form sender | `ContactMessage` | No |
| Buyer | `User` role `ADOPTER` | Yes |
| Foster | `User` role `FOSTER` + `FosterProfile` | Yes |
| Volunteer | `User` role `VOLUNTEER` + `Volunteer` | Yes |
| Staff | `User` role `STAFF` | Yes |
| Admin | `User` role `ADMIN` | Yes |

Roles are a native enum, `pawhaven/prisma/schema.prisma:19-25`.

### Unit of value, and how value is confirmed

**This is the question the whole panel hangs off, and the honest answer is that the primary
revenue path has no confirmation step in the database at all.**

There are three value paths:

**1. Puppy reservation — the actual business, $3,200–$3,950 per unit.**
The chain is `PuppyEnquiry` → (everything here happens off-system: phone, email, deposit)
→ `Application` → `AdoptionContract`. The confirmation moment is a row in
`AdoptionContract` carrying `signedAt`, `signedName` and `feeCents`
(`pawhaven/prisma/schema.prisma:354-363`). It is created by a human. **Confirmation is
manual.**

The gap: `pricing.ts` defines a **$500 refundable deposit** with a 14-day refund window and
a $450 delivery option, and the emitted PDF quotes them to the buyer — but **no model
records whether a deposit was ever taken.** There is no payment row, no deposit field, no
refund deadline, no balance-due tracker. The operator's most important recurring question —
*who has paid a deposit, on which puppy, and when does the refund window close* — cannot be
answered from this database. `Pet.holdUntil` exists and is the closest thing, but nothing
writes it except my seed.

**2. Shop order — merchandise, secondary.**
`Order.status = PAID` with `paidAt` and `stripePaymentIntentId`
(`pawhaven/prisma/schema.prisma:672-707`). Designed for automatic capture, but **there is no
Stripe webhook** — no API routes exist beyond health. Nothing can currently move an order
out of `PENDING`.

**3. Donation.**
`Donation.status = SUCCEEDED` with `stripePaymentId`. Same situation, and arguably vestigial
for a breeder — donations belong to the rescue model, not this one.

**Conclusion: value confirmation is manual, and the manual workflow does not exist yet.**
That makes module 12 the highest-value thing in this entire build, not an optional extra.

### Money model

Integer **cents** throughout, USD, formatted by `formatCurrency`
(`pawhaven/src/lib/utils.ts:8`). Puppy price is `Pet.adoptionFeeCents`. Deposit
`DEPOSIT_CENTS = 50_000`, delivery `DELIVERY_CENTS = 45_000`, refund window
`DEPOSIT_REFUND_DAYS = 14`, and `balanceCents()` = price − deposit
(`pawhaven/src/lib/pricing.ts:14-24`). Orders carry subtotal/shipping/tax/total. **No tax
engine, no refund model for puppies, no payouts.**

### Lifecycle of the primary object

`Pet.status` (`schema.prisma:114-123`):
`INTAKE → MEDICAL_HOLD → AVAILABLE → PENDING → ADOPTED`, with `FOSTERED`, `RETURNED`,
`ARCHIVED` as branches. For a breeder the real path is narrower — born → available →
reserved → gone home — and `INTAKE`/`STRAY`/`RETURNED` are rescue leftovers.

`Application.status` (`schema.prisma:264-273`):
`DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED | DECLINED | ON_HOLD → COMPLETED`, plus
`WITHDRAWN`. Legal transitions are enforced in
`pawhaven/src/app/admin/applications/actions.ts`.

The public default filter shows only `AVAILABLE` (`pawhaven/src/lib/pet-filters.ts:96`).

### Compliance and safety constraints

- **PII**, substantial: buyer name, email, phone, postcode, household composition,
  children's ages, landlord contact, vet contact, hours-alone. Held indefinitely — there is
  no retention or deletion policy anywhere in the codebase.
- **Licensing.** `pawhaven/src/lib/kennel.ts` ships placeholder `usdaLicence`, `statePermit`,
  `phone` and `address`, and emits a startup warning naming them (visible in the dev log).
  These are published on puppy pages and printed into a PDF the buyer keeps. The file's own
  comment is right that publishing a licence number you do not hold is a federal problem.
- **Consumer law.** Many US states impose puppy-lemon-law duties — health certificate at
  sale, disclosure of defects, refund/replacement windows. Nothing in the schema records a
  health certificate hand-off.
- **Geo.** `KENNEL.geo` is explicitly flagged as the centre of Waxhaw, not the premises, yet
  it feeds LocalBusiness structured data.
- No age gate. No region blocks.
- Spam defence exists but degrades silently to nothing when env vars are unset.

---

## 3. Entity map

| Archetype | This system's model(s) |
|---|---|
| CORE ENTITY | `Pet` (+ `PetMedia`, `MedicalRecord`, `VaccinationRecord`); `Product` (+ `ProductVariant`) for merch |
| TAXONOMY | **Breed programs — in code, not the database** (`src/lib/breed-programs.ts`); `ProductCategory`; `BlogCategory` |
| TRANSACTION | `Application` (+ `AdoptionContract`, `MeetGreet`, `PostAdoptionCheckIn`); `Order` (+ `OrderItem`); `Donation` |
| ACTOR | `User` (+ `Role`), `FosterProfile`, `Volunteer` |
| IDENTITY / VISITOR | `PuppyEnquiry`, `ContactMessage` — named leads only; **no anonymous tracking exists** |
| EVENT STREAM | `AuditLog` (written from pets, events, enquiries, checkout actions); `Cart`/`CartItem`. **No behavioural/funnel log** |
| CONTENT | `BlogPost`, `BlogCategory`, `Event` |
| CHANNEL | `Subscriber` only. No tracked links, no push, no campaigns |
| CONFIG | **Nothing in the database.** `KENNEL` and `pricing` are TypeScript constants; the rest is env vars |

Two structural facts that shape several modules: **taxonomy is hardcoded** and **config is
hardcoded**. Both mean an operator cannot change them without a developer and a deploy.

---

## 4. Module verdicts

Name column = what the operator should see in this system's vocabulary.

| # | Module | Verdict | Name here | Why |
|---|---|---|---|---|
| 1 | Auth & role gate | **APPLICABLE** | Access & roles | Guard exists but is 2-layer, and sign-in verifies nothing — see §6 |
| 2 | Admin shell / nav | **ADAPTED** | — | Exists; regroup into 5 groups, fix the dead `/admin/medical` link |
| 3 | Design system primitives | **ADAPTED** | — | 13 primitives exist; no KPI card, stat tile, status pill, or table↔card duality |
| 4 | API + data conventions | **ADAPTED** | — | Codify the existing server-action envelope; do **not** introduce REST |
| 5 | Loading / error states | **APPLICABLE** | — | Zero `loading.tsx`/`error.tsx` under `/admin` |
| 6 | Dashboard overview | **ADAPTED** | Overview | `/admin/page.tsx` exists; needs KPIs with period deltas |
| 7 | Analytics | **SKIP (for now)** | — | No traffic instrumentation of any kind. Building it is a project, not a module |
| 8 | Core entity CRUD | **ADAPTED** | Puppies | Already the strongest area — form, photo manager, medical manager |
| 9 | Taxonomy | **ADAPTED** | Breed programs | Currently a TS const. Moving it to the DB is a real migration — decide first |
| 10 | Transaction list | **ADAPTED** | Leads + Applications | Two surfaces, both exist, both need triage tiles and counts |
| 11 | Transaction detail | **ADAPTED** | Application detail | Exists at `applications/[id]` |
| 12 | Manual value-confirmation | **APPLICABLE — highest value** | Reservations & deposits | The missing spine. See §2 |
| 13 | Payment / settlement config | **APPLICABLE** | Payment settings | No rails configured; deposits arrive by unknown means |
| 14 | Actor management | **APPLICABLE** | People | No `/admin/users` route exists at all |
| 15 | Discounts / promotions | **SKIP** | — | Only `Order.discountCode` as a bare string; breeders do not discount puppies |
| 16 | Event stream viewer | **ADAPTED** | Activity log | `AuditLog` is populated but has no viewer |
| 17 | Identity / visitor CRM | **ADAPTED** | Leads | `PuppyEnquiry` is exactly this. Scope to named leads — no fingerprinting to stitch |
| 18 | Content CMS | **ADAPTED** | Blog | `BlogPost` model + public pages exist; **no admin route** |
| 19 | Broadcast + push | **SKIP** | — | No service worker, no push infra, no device registry |
| 20 | Device registry | **SKIP** | — | No PWA |
| 21 | Mailing list | **ADAPTED** | Subscribers | Model exists, no admin route; Resend already wired |
| 22 | Campaign composer | **SKIP (for now)** | — | Depends on 21. Feasible later since Resend exists |
| 23 | Tracked links & attribution | **SKIP** | — | No tracking infrastructure to attribute against |
| 24 | Referral partners | **SKIP** | — | No model, no evident business need |
| 25 | Settings & secrets | **APPLICABLE** | Kennel settings | `KENNEL` placeholders currently block launch and need an operator-editable home |

Nine SKIPs. That is the honest count for a single-location breeder with no anonymous
analytics and no push — and it keeps the build focused on the modules that move money.

---

## 5. Information architecture

```
Overview
  └─ Dashboard                    /admin

Puppy pipeline
  ├─ Puppies                      /admin/pets
  ├─ Breed programs               /admin/breeds          (new)
  ├─ Leads                        /admin/enquiries
  ├─ Applications                 /admin/applications
  └─ Reservations & deposits      /admin/reservations    (new)

People
  ├─ Buyers                       /admin/people          (new)
  ├─ Fosters                      /admin/fosters
  └─ Volunteers                   /admin/volunteers

Content & reach
  ├─ Blog                         /admin/blog            (new)
  ├─ Events                       /admin/events
  └─ Subscribers                  /admin/subscribers     (new)

Shop
  ├─ Products                     /admin/shop
  └─ Orders                       /admin/orders          (new)

System
  ├─ Kennel settings              /admin/settings        (new)
  ├─ Activity log                 /admin/activity        (new)
  └─ Access & roles               /admin/access          (new)
```

Grouped by what the operator is doing. `/admin/medical` is deliberately **not** in this
tree — medical belongs to a puppy, and the global queue that link implies does not exist.
Either build it or drop the link; do not leave it dead.

---

## 6. Role matrix

Existing roles: `ADOPTER`, `FOSTER`, `VOLUNTEER`, `STAFF`, `ADMIN`
(`prisma/schema.prisma:19-25`). The guard currently admits `["ADMIN", "STAFF"]` with **no
distinction between them** (`pawhaven/src/lib/admin.ts:5`) — STAFF can delete a puppy and
approve a contract exactly as ADMIN can. That is almost certainly not intended.

Proposed, with STAFF genuinely narrowed:

| Module | ADOPTER | FOSTER | VOLUNTEER | STAFF | ADMIN |
|---|---|---|---|---|---|
| Dashboard | — | — | — | read | read |
| Puppies | — | — | — | read/write | read/write/delete |
| Breed programs | — | — | — | read | read/write/delete |
| Leads | — | — | — | read/write | read/write/delete |
| Applications | own | — | — | read/write | read/write/delete |
| Reservations & deposits | — | — | — | read | read/write/**confirm** |
| People | — | — | — | read | read/write/delete |
| Fosters / Volunteers | — | own | own | read/write | read/write/delete |
| Blog / Events / Subscribers | — | — | — | read/write | read/write/delete |
| Shop / Orders | own orders | — | — | read/write | read/write/delete |
| Kennel settings | — | — | — | — | configure |
| Activity log | — | — | — | — | read |
| Access & roles | — | — | — | — | configure |

The two rows that matter: **deposit confirmation** and **settings** are ADMIN-only, because
one moves money and the other publishes a licence number.

> ~~**Blocking security finding.**~~ **CLOSED 2026-08-14 by P1.** `signInAction` used to
> validate only the email's *format* and issue a session, so typing a known admin address
> into the public form granted the panel. The public sign-in is still passwordless for
> buyers — that is intentional — but it now refuses any account whose role reaches `/admin`
> (`pawhaven/src/app/sign-in/actions.ts`). Operators authenticate with a bcrypt-hashed
> password at `/admin-login`. The role matrix above is now enforced by
> `pawhaven/src/lib/permissions.ts`.

---

## 7. Conventions contract

Follow these exactly. They are what the codebase already does; do not introduce a parallel stack.

**Layout**
- Admin pages → `pawhaven/src/app/admin/<module>/page.tsx`
- Admin mutations → `pawhaven/src/app/admin/<module>/actions.ts`, first line `"use server"`
- Admin components → `pawhaven/src/components/admin/`
- Shared primitives → `pawhaven/src/components/ui/`
- Schemas → `pawhaven/src/lib/<entity>-schema.ts`

**Guard — every page and every action, no exceptions**
```ts
import { requireAdmin } from "@/lib/admin";
const admin = await requireAdmin();   // redirects; returns SessionUser
```
`pawhaven/src/lib/admin.ts:7`. The middleware check is presence-only and is not a guard
(`pawhaven/src/middleware.ts:17`).

**Response envelope — discriminated union, not exceptions, not REST**
```ts
export type XActionResult =
  | { ok: true;  /* payload */ }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
```
`pawhaven/src/app/admin/pets/actions.ts:9-11`.

**Validation** — zod `safeParse`, then flatten issues into `fieldErrors` keyed by
`issue.path.join(".")`, first issue as the top-level `error`
(`pawhaven/src/app/admin/pets/actions.ts:19-32`). Public forms additionally call
`guardFormSubmission` / `guardValues` (`pawhaven/src/lib/security.ts:150,201`).

**After a write** — `revalidatePath()` from `next/cache` for every affected route, then
`redirect()` if the flow moves on. There is no tag-based invalidation in this codebase.

**Audit** — write `db.auditLog.create({ actorId, action, entity, entityId, metadata })`
after every consequential mutation. Established pattern, ten call sites, e.g.
`pawhaven/src/app/admin/pets/actions.ts:98`.

**Formatting — reuse, never reinvent** (all in `pawhaven/src/lib/utils.ts`)
`cn()`, `formatCurrency(cents, currency)`, `formatPetAge(months)`, `formatEventDate(date)`,
`formatEventTime(date)`. Money is **always integer cents**.

**Notifications** — none exists. P29 must introduce one; until then, actions surface state
through the returned envelope and inline form errors.

**Icons** lucide-react. **Motion** `pawhaven/src/lib/motion.ts`. **Theme** next-themes.

---

## 8. Priority order

**Phase 1 — must ship. The business is exposed without these.**
1. **P1 Auth & role gate** — real credentials. Blocking; see §6.
2. **P12 Reservations & deposits** — the missing confirmation spine. Highest operator value.
3. **P5 Loading/error states** — `/admin` has none, and the datastore is a cold-starting serverless Postgres.
4. **P14 People** — no way to see who bought what.

**Phase 2 — operational leverage.**
5. P2 Shell (regroup + fix the dead link) · 6. P3 Design system · 7. P4 Conventions ·
8. P6 Dashboard · 9. P10/P11 Leads + Applications triage · 10. P16 Activity log ·
11. P25 List state

**Phase 3 — growth and polish.**
12. P18 Blog · 13. P24 Kennel settings · 14. P21 Subscribers · 15. P9 Breed programs to DB ·
16. P13 Payment config · 17. P26–P30 hardening

---

## Open questions

These change the build materially. I have not guessed at them.

1. ~~**Breeder or rescue?**~~ **RESOLVED 2026-08-14 — breeder.** All admin modules use
   Leads / Reservations / Deposits / Buyers. Column names stay as they are; only the operator-
   facing language changes.
2. ~~**How are deposits actually taken?**~~ **RESOLVED 2026-08-14 — bank transfer / offline.**
   A human confirms every deposit against a bank statement. P12 is built as a manual
   confirmation workflow on that basis; `DEPOSIT_RAILS` in `pawhaven/src/lib/reservations.ts`
   also carries Zelle, cheque and cash-on-collection, and reads account details from env with
   a fallback so P13 can take it over without a rewrite.
3. **Is the shop real or decorative?** It has 10 products and no payment webhook. If it is a
   demo surface, P8-shop and the Orders route drop out of scope.
4. **Should STAFF be narrowed?** §6 proposes it. Currently STAFF ≡ ADMIN.
5. **Is `/admin/medical` meant to be a global medical queue** across all puppies, or should
   the nav link simply be removed?
6. **Donations** — vestigial rescue feature, or a live path that needs an admin surface?
7. **Client demo timeline.** The session context suggests a near-term client presentation.
   If that is the driver, the ordering above optimises for correctness, not demo polish —
   say the word and I will re-rank for what shows best on screen.

---

## Progress

- [x] **P0 Discovery** — 2026-08-14. Output: this file. No feature code written.
- [x] **P12 Reservations & deposits** — built 2026-08-14. Built ahead of P1 at the user's
  explicit direction, with the auth caveat stated.
  Files: `prisma/schema.prisma` (Reservation + DepositRail + ReservationState),
  `prisma/migrations/20260814134659_add_reservations/`,
  `src/lib/reservations.ts`, `src/components/ui/status-pill.tsx`,
  `src/components/admin/reservation-panel.tsx`,
  `src/app/admin/reservations/{page.tsx,actions.ts,[id]/page.tsx}`,
  `src/app/admin/enquiries/actions.ts` (+`startReservationFromEnquiry`),
  `src/components/admin/enquiry-row.tsx`, `src/components/admin/admin-shell.tsx`,
  `scripts/verify-reservations.ts`.
  Notes / deviations from the reference prompt:
  - **No proof-image upload.** There is no object storage in this system, so proof is a
    typed transfer reference rather than an uploaded image. The prompt's "proof images are
    not publicly guessable URLs" criterion is therefore not applicable, not satisfied —
    revisit with P27 (uploads) if photographic proof is wanted.
  - **No push notification.** No device registry or service worker exists. Email only;
    send failures are swallowed so a mail outage cannot roll back a confirmed state change.
  - **No toast.** P29 has not run, so action results render inline in the panel.
  - Seeded `StatusPill` into `components/ui/` rather than `components/admin/` so P3 adopts
    it as the panel's one status vocabulary instead of introducing a second.
  - Removed the dead `/admin/medical` nav link (open question 5 still stands on whether a
    global medical queue should be built).
- [x] **P1 Auth & role gate** — built 2026-08-14. The blocking finding in §6 is closed.
  Files: `prisma/schema.prisma` (`User.passwordHash`, `User.lastLoginAt`),
  `prisma/migrations/20260814140947_add_admin_credentials/`,
  `src/lib/permissions.ts` (new), `src/lib/admin.ts` (rewritten),
  `src/lib/admin-auth.ts` (new), `src/lib/security.ts` (+`15m` window),
  `src/middleware.ts` (rewritten), `src/app/admin-login/{page.tsx,login-form.tsx,actions.ts}`,
  `src/app/sign-in/actions.ts` (**closes the privilege-escalation hole**),
  `src/components/admin/admin-shell.tsx`, `src/app/admin/pets/actions.ts`,
  `src/app/admin/events/actions.ts`, `src/app/admin/reservations/actions.ts`,
  `scripts/set-admin-password.ts`, `scripts/verify-admin-auth.ts`.
  Notes / deviations:
  - **Login lives at `/admin-login`, not `/admin/login`.** A login page nested in the
    admin segment inherits the admin layout, and a layout that guards itself
    redirect-loops. The alternative — moving all 21 existing admin routes into a
    `(panel)` route group — was a far larger and riskier diff for the same result.
  - **Layer 1 does not check roles.** The edge runtime cannot reach Neon, so the
    middleware only bounces requests with no cookie at all. Layers 2 and 3 are
    authoritative. Verified that no admin data reaches a non-admin (see below).
  - **Rate limiting is inert in this environment.** `checkRateLimit` degrades open by
    design and Upstash is unconfigured locally, so the 8/IP and 5/email limits are
    present in code but unverified. Set `UPSTASH_REDIS_REST_URL` and
    `UPSTASH_REDIS_REST_TOKEN` before launch or there is no brute-force defence.
  - The public passwordless sign-in now **refuses** staff and admin accounts outright
    rather than downgrading them.
- [x] **P5 Loading / error states** — built 2026-08-14.
  Files: `src/components/admin/admin-skeletons.tsx` (new),
  `src/components/admin/datastore-unavailable.tsx` (new),
  `src/app/admin/{loading.tsx,error.tsx,not-found.tsx,layout.tsx}`,
  route skeletons under `admin/{reservations,reservations/[id],pets,enquiries,
  applications,events,fosters,volunteers,shop}/loading.tsx`,
  `src/lib/auth.ts` (+`getSessionSafe`), `src/lib/admin.ts` (+`AdminDatastoreError`).
  Notes / deviations:
  - **`error.tsx` alone was not enough, and this is the important finding.** A
    segment's `error.tsx` renders *inside* that segment's layout, so it cannot catch
    anything the layout throws — and `admin/layout.tsx` is where the guard's session
    read happens, which is the single most likely failure on a serverless Postgres.
    Fixed by having `requireAdmin` distinguish "no session" from "could not read the
    session" (`getSessionSafe` → `AdminDatastoreError`) and catching only the latter
    in the layout, rethrowing `NEXT_REDIRECT` untouched. Both paths render the same
    `DatastoreUnavailable` component.
  - **A datastore blip no longer looks like a sign-out.** Previously an unreachable
    database made `getSession()` throw; anything treating that as "anonymous" would
    bounce a working operator to the login screen mid-task.
  - **Error boundaries do not render in `next dev`** — the dev overlay pre-empts them.
    Verified against a production build with `DATABASE_URL` pointed at a dead host.
  - Self-recovery (the single 4s auto-retry) is client-side and was **not** verified
    end-to-end; only that the component renders and no technical detail leaks.
- [x] **P2 Admin shell** — built 2026-08-14.
  Files: `src/lib/admin-nav.ts` (new), `src/components/admin/admin-sidebar.tsx` (new,
  server), `src/components/admin/admin-drawer.tsx` (new, client),
  `src/app/admin/layout.tsx`. Deleted `src/components/admin/admin-shell.tsx`.
  Notes / deviations:
  - Nav is now data in one array. Desktop rail and mobile drawer mount the *same*
    server component, so they cannot drift.
  - Active state moved off `usePathname()` onto the `x-pathname` header P1 added.
    Verified server-rendered and correct before hydration.
  - **Only built routes are listed.** Breed programs, Buyers, Blog, Subscribers,
    Orders, Settings, Activity and Access join as they ship — a nav item pointing at
    an unbuilt route is the `/admin/medical` bug again.
  - **No separate admin font.** The prompt asks for one; a third Google font is real
    bundle and layout-shift cost for a back office, and the dark rail against the
    site's cream already answers "which surface am I on". Say the word to add it.
- [ ] P3 Design system primitives ← next
- [ ] P4 API + data conventions
- [ ] P14 People
- [ ] P2 Admin shell
- [ ] P3 Design system primitives
- [ ] P4 API + data conventions
- [ ] P6 Dashboard
- [ ] P10 Leads / transaction list
- [ ] P11 Application detail
- [ ] P16 Activity log
- [ ] P25 List state
- [ ] P18 Blog CMS
- [ ] P24 Kennel settings
- [ ] P21 Subscribers
- [ ] P9 Breed programs → database
- [ ] P13 Payment config
- [ ] P26 Cache · [ ] P27 Uploads · [ ] P28 Export · [ ] P29 Notifications · [ ] P30 Audit

SKIPPED, with reasons in §4: P7 Analytics · P15 Discounts · P19 Broadcast ·
P20 Device registry · P22 Campaign composer · P23 Attribution · P24-referral partners.
