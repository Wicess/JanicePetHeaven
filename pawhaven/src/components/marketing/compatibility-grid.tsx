import { Baby, Cat, Dog, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface PetForCompatibility {
  goodWithKids: string;
  goodWithDogs: string;
  goodWithCats: string;
  isHouseTrained: boolean;
}

const tone: Record<string, { label: string; className: string }> = {
  YES: {
    label: "Yes",
    className: "bg-sage/30 text-sage-dark",
  },
  WITH_TRAINING: {
    label: "With training",
    className: "bg-amber-100 text-amber-800",
  },
  NO: {
    label: "Best not",
    className: "bg-red-100 text-red-700",
  },
  UNKNOWN: {
    label: "Unknown",
    className: "bg-cream-200 text-ink-muted",
  },
};

function Cell({
  icon: Icon,
  label,
  status,
}: {
  icon: React.ElementType;
  label: string;
  status: string;
}) {
  const t = tone[status] ?? tone.UNKNOWN;
  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-ink/10 bg-cream-50 p-6">
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-cream-200 text-ink">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-xs font-medium",
            t.className,
          )}
        >
          {t.label}
        </span>
      </div>
      <p className="font-display text-lg tracking-tight">{label}</p>
    </div>
  );
}

export function CompatibilityGrid({ pet }: { pet: PetForCompatibility }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Cell icon={Baby} label="Kids" status={pet.goodWithKids} />
      <Cell icon={Dog} label="Other dogs" status={pet.goodWithDogs} />
      <Cell icon={Cat} label="Cats" status={pet.goodWithCats} />
      <Cell
        icon={Home}
        label="House-trained"
        status={pet.isHouseTrained ? "YES" : "UNKNOWN"}
      />
    </div>
  );
}
