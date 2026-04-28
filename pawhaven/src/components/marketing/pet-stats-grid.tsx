import { formatPetAge } from "@/lib/utils";

const sizeLabel: Record<string, string> = {
  TOY: "Toy",
  SMALL: "Small",
  MEDIUM: "Medium",
  LARGE: "Large",
  GIANT: "Giant",
};
const sexLabel: Record<string, string> = {
  MALE: "Male",
  FEMALE: "Female",
  UNKNOWN: "Unknown",
};
const energyLabel: Record<string, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  VERY_HIGH: "Very high",
};

interface PetForStats {
  ageMonths: number | null;
  size: string;
  sex: string;
  weightLbs: { toString(): string } | null;
  color: string | null;
  breedPrimary: string | null;
  breedSecondary: string | null;
  energyLevel: string;
  isSpayedNeutered: boolean;
  microchipId: string | null;
  intakeDate: Date;
}

export function PetStatsGrid({ pet }: { pet: PetForStats }) {
  const breed =
    [pet.breedPrimary, pet.breedSecondary].filter(Boolean).join(" · ") ||
    "Mixed breed";

  const stats: { label: string; value: string }[] = [
    { label: "Age", value: formatPetAge(pet.ageMonths) },
    { label: "Sex", value: sexLabel[pet.sex] ?? pet.sex },
    { label: "Size", value: sizeLabel[pet.size] ?? pet.size },
    {
      label: "Weight",
      value: pet.weightLbs ? `${pet.weightLbs.toString()} lbs` : "—",
    },
    { label: "Breed", value: breed },
    { label: "Color", value: pet.color ?? "—" },
    {
      label: "Energy",
      value: energyLabel[pet.energyLevel] ?? pet.energyLevel,
    },
    {
      label: "Spayed / neutered",
      value: pet.isSpayedNeutered ? "Yes" : "Not yet",
    },
    {
      label: "Microchipped",
      value: pet.microchipId ? "Yes" : "Not yet",
    },
    {
      label: "Joined our care",
      value: new Intl.DateTimeFormat("en-US", {
        month: "short",
        year: "numeric",
      }).format(pet.intakeDate),
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col gap-1 bg-cream-50 p-5">
          <dt className="text-xs uppercase tracking-[0.16em] text-ink-muted">
            {s.label}
          </dt>
          <dd className="font-display text-lg tracking-tight">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
