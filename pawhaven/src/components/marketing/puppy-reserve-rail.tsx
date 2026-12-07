import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { SavePetButton } from "@/components/marketing/save-pet-button";
import { ShareButton } from "@/components/marketing/share-button";
import { CompatibilityGrid } from "@/components/marketing/compatibility-grid";
import { KENNEL, publicPhone } from "@/lib/kennel";
import { cn, formatCurrency, formatPetAge } from "@/lib/utils";
import { DEPOSIT_PERCENT, depositFor } from "@/lib/pricing";
import { petPath } from "@/lib/pet-path";

const statusMeta: Record<string, { label: string; live: boolean }> = {
  AVAILABLE: { label: "Available", live: true },
  PENDING: { label: "Reserved", live: false },
  ADOPTED: { label: "Already homed", live: false },
  // Historical enum names (the schema began as a rescue's); breeder labels.
  MEDICAL_HOLD: { label: "Not ready yet", live: false },
  FOSTERED: { label: "Reserved", live: false },
  INTAKE: { label: "Coming soon", live: false },
};

export type ReserveRailPet = {
  id: string;
  slug: string;
  color: string | null;
  name: string;
  bio: string | null;
  temperamentNotes: string | null;
  breedPrimary: string | null;
  breedSecondary: string | null;
  sex: string;
  ageMonths: number | null;
  goodWithKids: string;
  goodWithDogs: string;
  goodWithCats: string;
  status: string;
  microchipId: string | null;
  priceCents: number;
  isSaved: boolean;
};

/**
 * Identity, the remaining attributes, and the calls to action.
 *
 * The price shows when KENNEL.publishPrices is on. The button opens the
 * information-pack request, which is where every sale starts: it records the
 * lead the admin turns into a reservation and deposit.
 */
export function PuppyReserveRail({ pet }: { pet: ReserveRailPet }) {
  const status = statusMeta[pet.status] ?? statusMeta.AVAILABLE;
  const available = pet.status === "AVAILABLE";

  /*
   * The identity facts, as a scannable grid rather than a sentence. Reading
   * "French Bulldog · Male · 3 months" as one grey line makes separate answers
   * look like decoration.
   *
   * Colour, adult size, desexed status and location were dropped: four of the
   * eight cells restated what the breed page or the enquiry already covers,
   * and a grid is only scannable while every cell earns its place.
   */
  const specs = [
    {
      label: "Breed",
      value: [pet.breedPrimary, pet.breedSecondary].filter(Boolean).join(" / "),
    },
    {
      label: "Sex",
      value:
        pet.sex === "FEMALE" ? "Female" : pet.sex === "MALE" ? "Male" : null,
    },
    { label: "Age now", value: formatPetAge(pet.ageMonths) },
    { label: "Microchip", value: pet.microchipId },
  ].filter((s): s is { label: string; value: string } => Boolean(s.value));

  return (
    <div className="flex flex-col gap-8">
      <div>
        {/* The system's mono micro-label, with the hero's live dot. */}
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
          <span className="inline-flex items-center gap-2 text-ink">
            <span className="relative flex h-1.5 w-1.5">
              {status.live ? (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage-dark opacity-70 motion-reduce:animate-none" />
              ) : null}
              <span
                className={`relative inline-flex h-1.5 w-1.5 rounded-full ${status.live ? "bg-sage-dark" : "bg-ink-muted"}`}
              />
            </span>
            {status.label}
          </span>
          {available ? (
            <>
              <span aria-hidden className="text-ink/20">
                /
              </span>
              <span>Ready to go home</span>
            </>
          ) : null}
        </p>

        {/* The name is the design; the line under it is what people search
            ("cavapoo puppy for sale"). Both belong to the one H1. */}
        <h1 className="mt-5">
          <span className="block font-display text-[clamp(2.25rem,7vw,5rem)] leading-[0.92] tracking-[-0.025em]">
            {pet.name}
          </span>
          <span className="mt-2 block font-display text-lg tracking-tight text-ink-muted md:mt-3 md:text-2xl">
            {pet.breedPrimary ?? "Puppy"} puppy for sale
          </span>
        </h1>

        {/*
          The description sits directly under the name because it is the
          highest-converting element on a listing — it was previously a section
          below the fold, under a small grey "About" label, where it read as an
          afterthought rather than the reason someone stays.
        */}
        {pet.bio ? (
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ink-soft md:mt-6 md:text-lg lg:text-xl">
            {pet.bio}
          </p>
        ) : null}

        {/*
          The temperament line used to be its own band below the fold. It is a
          second, quieter sentence about living with this particular puppy, so
          it belongs with the description rather than a screen away from it —
          set in a different register so it reads as a note, not a repeat.
        */}
        {pet.temperamentNotes ? (
          <p className="mt-5 max-w-[62ch] border-l-2 border-terracotta-dark/40 pl-4 leading-relaxed text-ink-muted">
            {pet.temperamentNotes}
          </p>
        ) : null}
      </div>

      {/* Identity first, then the verdicts. */}
      <div className="space-y-5">
        <dl
          className={cn(
            "grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10",
            specs.length >= 4 ? "sm:grid-cols-4" : "sm:grid-cols-3",
            /* An odd count leaves the last mobile slot empty, and the hairline
               background shows through as a grey block — span it instead. */
            specs.length % 2 === 1 &&
              "[&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1",
          )}
        >
          {specs.map((spec) => (
            <div key={spec.label} className="bg-cream-50 px-4 py-3.5">
              <dt className="font-mono text-[10px] uppercase sm:text-[11px] tracking-[0.18em] text-ink-muted">
                {spec.label}
              </dt>
              <dd className="mt-1 truncate font-display text-lg tracking-tight">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>

        <div>
          <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            Lives well with
          </p>
          <CompatibilityGrid pet={pet} />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {KENNEL.publishPrices && pet.priceCents > 0 ? (
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 rounded-2xl border border-ink/10 bg-cream-50 px-5 py-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted sm:text-[11px]">
                Price
              </p>
              <p className="mt-1 font-display text-3xl tracking-tight">
                {formatCurrency(pet.priceCents)}
              </p>
            </div>
            <p className="text-sm text-ink-muted">
              Pay in full, or {formatCurrency(depositFor(pet.priceCents))} down
              ({DEPOSIT_PERCENT}%) · balance at handover
            </p>
          </div>
        ) : null}

        {available ? (
          /*
           * One button, named after this puppy. It opens the information-pack
           * request — the only path that creates a lead an admin can turn
           * into a reservation (the old /apply form led nowhere).
           *
           * It is a styled Link rather than a <Button> inside one: a <button>
           * nested in an <a> is invalid HTML and gives the row two focus stops
           * for a single action.
           */
          <Link
            href={`/adopt/${pet.slug}/request`}
            className={cn(
              "group relative flex h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full",
              "bg-ink font-medium text-cream-50",
              /* A long soft shadow in the ink's own colour, the same language
                 as the matted photo opposite, so the button sits on the page
                 rather than being pasted onto it. It deepens and the button
                 lifts a hair on hover — the only motion on an otherwise still
                 column, which is what makes it read as the thing to press. */
              "shadow-[0_18px_38px_-18px_rgba(17,17,15,0.75)]",
              "transition-[transform,box-shadow,background-color] duration-200 ease-out",
              "hover:-translate-y-0.5 hover:bg-ink-soft hover:shadow-[0_26px_50px_-18px_rgba(17,17,15,0.85)]",
              "active:translate-y-0 active:shadow-[0_12px_28px_-16px_rgba(17,17,15,0.75)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100",
              "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
            )}
          >
            {/* A single slow sheen on hover. It reads as a highlight passing
                over a solid surface, not as a gradient sitting on the fill. */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-cream-50/10 transition-[left] duration-700 ease-out group-hover:left-[150%] motion-reduce:hidden"
            />
            <span className="text-base tracking-tight">Reserve {pet.name}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none" />
          </Link>
        ) : null}
        {available ? (
          <p className="text-center text-xs leading-relaxed text-ink-muted">
            Step one is {pet.name}&rsquo;s free information pack — health
            records, contract and how the deposit works, by email. Nothing to
            pay yet.
          </p>
        ) : (
          <div className="rounded-3xl bg-cream-200 p-6 text-center">
            <p className="font-medium">
              {pet.name} is {status.label.toLowerCase()}.
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Join the waitlist and we&rsquo;ll tell you when a matching litter
              is ready.
            </p>
            {/* Styled links, not <Button> inside <Link> (invalid HTML). */}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link
                href={`/contact?subject=${encodeURIComponent(`Waitlist — ${pet.breedPrimary ?? "puppy"}`)}`}
                className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-cream-50 transition hover:bg-ink-soft"
              >
                Join the waitlist
              </Link>
              <Link
                href="/adopt"
                className="inline-flex h-11 items-center rounded-full border border-ink/15 px-5 text-sm font-medium transition hover:border-ink/40"
              >
                See available puppies
              </Link>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm font-medium">
          <span className="flex items-center gap-2">
            <SavePetButton
              petId={pet.id}
              petSlug={pet.slug}
              petName={pet.name}
              initialSaved={pet.isSaved}
              className="h-8 w-8 bg-cream-200"
            />
            Save {pet.name}
          </span>
          <ShareButton
            title={`${pet.name} — ${pet.breedPrimary ?? "puppy"} for sale`}
            path={petPath(pet)}
          />
          {publicPhone() ? (
            <a
              href={`tel:${publicPhone()!.replace(/[^\d+]/g, "")}`}
              className="flex items-center gap-1.5 text-ink-soft underline-offset-4 hover:underline"
            >
              <Phone className="h-4 w-4" /> {publicPhone()}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
