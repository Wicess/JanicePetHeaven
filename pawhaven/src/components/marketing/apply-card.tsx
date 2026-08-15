import Link from "next/link";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShareButtons } from "@/components/marketing/share-buttons";

interface PetForCard {
  slug: string;
  name: string;
  status: string;
  shelterCity: string | null;
  shelterState: string | null;
  intakeDate: Date;
}

const ctaText: Record<string, string> = {
  AVAILABLE: "Apply to adopt",
  PENDING: "Submit a backup application",
  MEDICAL_HOLD: "Reserve a meet-and-greet",
  INTAKE: "Apply to be first in line",
  FOSTERED: "Apply to adopt",
};

export function ApplyCard({ pet }: { pet: PetForCard }) {
  const cta = ctaText[pet.status] ?? "Apply to adopt";
  const days = Math.max(
    1,
    Math.floor((Date.now() - pet.intakeDate.getTime()) / (1000 * 60 * 60 * 24)),
  );

  return (
    <aside className="rounded-[2rem] border border-ink/10 bg-cream-50 p-6 shadow-[0_30px_60px_-40px_rgba(17,17,15,0.25)] md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
            What&rsquo;s included
          </p>
          <p className="mt-2 font-display text-3xl leading-tight tracking-tight">
            Vet care, vaccines, microchip and written guarantees.
          </p>
          <p className="mt-2 text-xs text-ink-muted">
            Full pricing is in the information pack — request it and it arrives
            by email in minutes.
          </p>
        </div>
      </div>

      <Link href={`/apply/${pet.slug}`} className="mt-6 block">
        <Button className="w-full" size="lg">
          {cta}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
      <Link href={`/contact?subject=Meet+${pet.name}`} className="mt-2 block">
        <Button variant="outline" className="w-full">
          Schedule a meet-and-greet
        </Button>
      </Link>

      <div className="mt-6 grid gap-3 border-t border-ink/10 pt-6 text-sm text-ink-muted">
        {pet.shelterCity ? (
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4" aria-hidden />
            {pet.shelterCity}
            {pet.shelterState ? `, ${pet.shelterState}` : ""}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-2">
          <Calendar className="h-4 w-4" aria-hidden />
          With us {days} {days === 1 ? "day" : "days"}
        </span>
      </div>

      <div className="mt-6 border-t border-ink/10 pt-6">
        <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
          Share {pet.name}
        </p>
        <div className="mt-3">
          <ShareButtons
            title={`Meet ${pet.name}`}
            slug={`/adopt/${pet.slug}`}
          />
        </div>
      </div>
    </aside>
  );
}
