import { cn } from "@/lib/utils";

interface PetForCompatibility {
  goodWithKids: string;
  goodWithDogs: string;
  goodWithCats: string;
}

/**
 * The three suitability answers, in the same hairline language as the identity
 * spec grid beside them.
 *
 * These used to be large rounded cards with icon circles — a second visual
 * system sitting a full screen away from the facts they belong with. Same
 * grid, same mono label, same display value; only the tone dot differs,
 * because these are the answers that carry a verdict.
 */

const tone: Record<string, { label: string; dot: string }> = {
  YES: { label: "Yes", dot: "bg-sage-dark" },
  WITH_TRAINING: { label: "With training", dot: "bg-amber-500" },
  NO: { label: "Best not", dot: "bg-terracotta-dark" },
  UNKNOWN: { label: "Unknown", dot: "bg-ink/25" },
};

function Cell({ label, status }: { label: string; status: string }) {
  const t = tone[status] ?? tone.UNKNOWN;
  return (
    <div className="bg-cream-50 px-4 py-3.5">
      <dt className="font-mono text-[10px] uppercase sm:text-[11px] tracking-[0.18em] text-ink-muted">
        {label}
      </dt>
      <dd className="mt-1 flex items-center gap-2">
        <span
          aria-hidden
          className={cn("h-1.5 w-1.5 flex-shrink-0 rounded-full", t.dot)}
        />
        <span className="truncate font-display text-lg tracking-tight">
          {t.label}
        </span>
      </dd>
    </div>
  );
}

export function CompatibilityGrid({ pet }: { pet: PetForCompatibility }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 sm:grid-cols-3",
        /* Three cells in two mobile columns would leave the last slot empty,
           and the hairline background shows through as a grey block. */
        "[&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1",
      )}
    >
      <Cell label="Kids" status={pet.goodWithKids} />
      <Cell label="Dogs" status={pet.goodWithDogs} />
      <Cell label="Cats" status={pet.goodWithCats} />
    </dl>
  );
}
