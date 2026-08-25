import Link from "next/link";
import { ArrowRight, Phone, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SavePetButton } from "@/components/marketing/save-pet-button";
import { CompatibilityGrid } from "@/components/marketing/compatibility-grid";
import { KENNEL } from "@/lib/kennel";
import { cn, formatPetAge } from "@/lib/utils";

const statusMeta: Record<string, { label: string; live: boolean }> = {
  AVAILABLE: { label: "Available", live: true },
  PENDING: { label: "Reserved", live: false },
  ADOPTED: { label: "Already homed", live: false },
  MEDICAL_HOLD: { label: "Medical hold", live: false },
  FOSTERED: { label: "In foster home", live: false },
  INTAKE: { label: "Just arrived", live: false },
};

export type ReserveRailPet = {
  id: string;
  slug: string;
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
  isSaved: boolean;
};

/**
 * Identity, the remaining attributes, and the calls to action.
 *
 * No figures appear here. Pricing is disclosed in the information pack the
 * visitor requests by email, so the enquiry form is the gate.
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

        <h1 className="mt-5 font-display text-[clamp(3.5rem,8vw,6rem)] leading-[0.86] tracking-tight">
          {pet.name}
        </h1>

        {/*
          The description sits directly under the name because it is the
          highest-converting element on a listing — it was previously a section
          below the fold, under a small grey "About" label, where it read as an
          afterthought rather than the reason someone stays.
        */}
        {pet.bio ? (
          <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-ink-soft md:text-xl">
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
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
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
        {available ? (
          /*
           * One button, named after this puppy, pointing at /apply/[slug]
           * because that is where adopting actually starts.
           *
           * It is a styled Link rather than a <Button> inside one: a <button>
           * nested in an <a> is invalid HTML and gives the row two focus stops
           * for a single action.
           */
          <Link
            href={`/apply/${pet.slug}`}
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
            <span className="text-base tracking-tight">Adopt {pet.name}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none" />
          </Link>
        ) : (
          <div className="rounded-3xl bg-cream-200 p-6 text-center">
            <p className="font-medium">
              {pet.name} is {status.label.toLowerCase()}.
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Join the waitlist and we&rsquo;ll email you 48 hours before a
              matching litter goes public.
            </p>
            <Link href="/adopt" className="mt-4 inline-block">
              <Button variant="outline">See available puppies</Button>
            </Link>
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
          <span className="flex items-center gap-1.5 text-ink-soft">
            <Share2 className="h-4 w-4" /> Share
          </span>
          <a
            href={`tel:${KENNEL.phone.replace(/[^\d+]/g, "")}`}
            className="flex items-center gap-1.5 text-ink-soft underline-offset-4 hover:underline"
          >
            <Phone className="h-4 w-4" /> {KENNEL.phone}
          </a>
        </div>
      </div>
    </div>
  );
}
