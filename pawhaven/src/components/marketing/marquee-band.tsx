import { Marquee } from "@/components/motion/marquee";
import { PawPrint } from "lucide-react";

const ITEMS = [
  "Adopt a dog",
  "Foster a dog",
  "Donate to rescue",
  "All 50 states",
  "Real homes",
  "Real dogs",
  "Made in Texas",
  "Built for the U.S.",
];

export function MarqueeBand() {
  return (
    <section className="border-y border-ink/10 bg-ink py-6 text-cream-50 md:py-8">
      <Marquee
        duration={36}
        items={ITEMS.map((label) => (
          <span
            key={label}
            className="inline-flex items-center gap-6 font-display text-3xl tracking-tight md:text-5xl"
          >
            <PawPrint className="h-5 w-5 text-terracotta md:h-7 md:w-7" />
            <span>{label}</span>
          </span>
        ))}
      />
    </section>
  );
}
