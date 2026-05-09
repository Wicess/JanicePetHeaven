import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShareButtons } from "@/components/marketing/share-buttons";
import { formatCurrency } from "@/lib/utils";

interface PetForCard {
  slug: string;
  name: string;
  status: string;
  adoptionFeeCents: number;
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

  return (
    <aside className="rounded-[2rem] border border-ink/10 bg-cream-50 p-6 shadow-[0_30px_60px_-40px_rgba(17,17,15,0.25)] md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
            Adoption fee
          </p>
          <p className="mt-2 font-display text-5xl tracking-tight">
            {formatCurrency(pet.adoptionFeeCents)}
          </p>
          <p className="mt-2 text-xs text-ink-muted">
            Covers vaccines, sterilization, and microchip.
          </p>
        </div>
      </div>

      <Link href={`/apply/${pet.slug}`} className="mt-6 block">
        <Button className="w-full" size="lg">
          {cta}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>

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
