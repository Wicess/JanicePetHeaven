import { db } from "@/lib/db";
import type { PriceRange } from "@/lib/breed-faqs";

/**
 * Live per-breed numbers for copy and FAQ answers: how many puppies are listed
 * and their price range. Read from the catalogue on every render so the
 * figures on a breed or state page can never drift from what is for sale.
 */
export async function getBreedStats(): Promise<Map<string, PriceRange>> {
  const rows = await db.pet.groupBy({
    by: ["breedPrimary"],
    where: { status: "AVAILABLE" },
    _count: { _all: true },
    _min: { adoptionFeeCents: true },
    _max: { adoptionFeeCents: true },
  });
  return new Map(
    rows
      .filter((r) => r.breedPrimary)
      .map((r) => [
        r.breedPrimary as string,
        {
          count: r._count._all,
          minCents: r._min.adoptionFeeCents ?? 0,
          maxCents: r._max.adoptionFeeCents ?? 0,
        },
      ]),
  );
}
