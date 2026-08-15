import Link from "next/link";
import { Check, Phone, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SavePetButton } from "@/components/marketing/save-pet-button";
import { KENNEL } from "@/lib/kennel";
import { formatPetAge } from "@/lib/utils";

const statusMeta: Record<
  string,
  { label: string; variant: "sage" | "warning" | "muted" }
> = {
  AVAILABLE: { label: "Available", variant: "sage" },
  PENDING: { label: "Reserved", variant: "warning" },
  ADOPTED: { label: "Already homed", variant: "muted" },
  MEDICAL_HOLD: { label: "Medical hold", variant: "warning" },
  FOSTERED: { label: "In foster home", variant: "muted" },
  INTAKE: { label: "Just arrived", variant: "muted" },
};

export type ReserveRailPet = {
  id: string;
  slug: string;
  name: string;
  breedPrimary: string | null;
  sex: string;
  color: string | null;
  ageMonths: number | null;
  status: string;
  microchipId: string | null;
  isSaved: boolean;
};

/**
 * Identity, what the fee covers, and the calls to action.
 *
 * No figures appear here. Pricing is disclosed in the information pack the
 * visitor requests by email, so the enquiry form is the gate. What stays on
 * the page is the *shape* of the cost — what is included, that nothing is
 * added later, and how payment is taken — because that is what separates us
 * from a scam listing regardless of the number.
 */
export function PuppyReserveRail({ pet }: { pet: ReserveRailPet }) {
  const status = statusMeta[pet.status] ?? statusMeta.AVAILABLE;
  const available = pet.status === "AVAILABLE";

  const identity = [
    pet.breedPrimary,
    pet.sex === "FEMALE" ? "Female" : pet.sex === "MALE" ? "Male" : null,
    pet.color,
    formatPetAge(pet.ageMonths),
  ]
    .filter(Boolean)
    .join("  ·  ");

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={status.variant}>{status.label}</Badge>
        {available ? <Badge variant="muted">Ready to go home</Badge> : null}
      </div>

      <header>
        <h1 className="font-display text-6xl leading-[0.95] tracking-tight md:text-7xl">
          {pet.name}
        </h1>
        <p className="mt-3 text-lg text-ink-muted">{identity}</p>
        {pet.microchipId ? (
          <p className="mt-2 text-sm text-ink-muted">
            Microchip {pet.microchipId}
          </p>
        ) : null}
      </header>

      {/* What the fee covers. The figure itself is not published here — it
          arrives in the requested pack, so the enquiry is the gate. */}
      <div className="rounded-3xl border border-ink bg-cream-50 p-6 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-2xl tracking-tight md:text-3xl">
            What&rsquo;s included
          </p>
          <Badge variant="sage">No hidden fees</Badge>
        </div>

        <ul className="mt-5 space-y-3 text-sm">
          <IncludedRow label="Full vet exam and written health report" />
          <IncludedRow label="Vaccinations and deworming to date" />
          <IncludedRow label="Microchip, registered and transferred to you" />
          <IncludedRow label="Health and genetic guarantees in writing" />
          <IncludedRow label="Lifetime take-back, at any age" />
        </ul>

        <p className="mt-5 border-t border-cream-300 pt-4 text-sm leading-relaxed text-ink-muted">
          {pet.name}&rsquo;s price, the deposit and every optional cost are set
          out in full in the information pack — request it below and it reaches
          your inbox in a couple of minutes. Nothing is added later.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {available ? (
          <>
            <Link href={`/adopt/${pet.slug}/request`} className="block">
              <Button size="lg" className="w-full flex-col gap-0.5 py-5">
                <span>Request {pet.name}&rsquo;s information pack</span>
                <span className="text-xs font-medium opacity-80">
                  Free · includes full pricing · no payment
                </span>
              </Button>
            </Link>
            <Link href={`/apply/${pet.slug}`} className="block">
              <Button variant="outline" size="lg" className="w-full flex-col gap-0.5 py-5">
                <span>Book a live video meet</span>
                <span className="text-xs font-medium text-ink-muted">
                  See {pet.name} on camera before you commit
                </span>
              </Button>
            </Link>
          </>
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

      {/* The anti-scam block. Naming the exact channels is what makes it useful. */}
      <div className="rounded-3xl bg-ink p-6 text-cream-50">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta-light">
          How we take payment
        </p>
        <p className="mt-3 text-sm leading-relaxed">
          Card or bank transfer through our own checkout only. Funds sit in
          escrow and are released to us 48 hours after you have the puppy. We
          will never ask for Zelle, Cash App, Venmo, gift cards, wire transfer
          or crypto. If anyone claiming to be us does — it is not us.
        </p>
      </div>
    </div>
  );
}

function IncludedRow({ label }: { label: string }) {
  return (
    <li className="flex items-start gap-2.5">
      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-sage-dark" />
      <span className="text-ink-soft">{label}</span>
    </li>
  );
}
