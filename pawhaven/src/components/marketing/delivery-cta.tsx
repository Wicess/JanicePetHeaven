import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

/* The states with the most puppy-buying households, as one-tap links. Each is
   also an internal link from the homepage into the location pages, which is
   how a new page earns enough authority to be crawled and ranked. */
const POPULAR = [
  { name: "Texas", slug: "texas" },
  { name: "Florida", slug: "florida" },
  { name: "California", slug: "california" },
  { name: "New York", slug: "new-york" },
  { name: "Georgia", slug: "georgia" },
  { name: "North Carolina", slug: "north-carolina" },
];

/**
 * Homepage closer: nationwide delivery. Replaces a donation appeal that
 * belonged to a rescue, not a breeder. Same composition as before.
 */
export function DeliveryCta() {
  return (
    <section className="border-t border-ink/10">
      <div className="container py-10 md:py-16">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-terracotta text-cream-50 md:rounded-[2rem]">
          <div className="absolute inset-0 opacity-25 mix-blend-multiply">
            <Image
              src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=2000&q=80"
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>

          <div className="relative grid gap-7 p-6 sm:gap-10 sm:p-10 md:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:p-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-cream-50/15 px-3 py-1 text-xs uppercase tracking-[0.18em] backdrop-blur">
                <MapPin className="h-3.5 w-3.5" /> Nationwide delivery
              </span>
              <h2 className="mt-5 font-display text-[2rem] leading-[1] tracking-tight sm:text-5xl lg:text-6xl">
                Puppies delivered{" "}
                <br className="hidden sm:block" />
                to all 50 states.
              </h2>
              <p className="mt-4 max-w-xl text-sm text-cream-50/85 sm:text-base">
                Close enough to drive? We bring your puppy to your door. Further
                away, a flight nanny flies with them in the cabin and hands them
                to you at your nearest major airport. Never as cargo.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:max-w-lg lg:max-w-none">
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {POPULAR.map((s) => (
                  <li key={s.slug}>
                    <Link
                      href={`/puppies-for-sale/${s.slug}`}
                      className="block rounded-2xl border border-cream-50/30 bg-cream-50/10 px-3 py-3 text-center text-sm font-medium backdrop-blur transition hover:bg-cream-50/20"
                    >
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/puppies-for-sale">
                <Button
                  variant="primary"
                  className="w-full bg-cream-50 text-terracotta-dark hover:bg-cream-100"
                >
                  Find delivery to your state
                </Button>
              </Link>
              <Link href="/adopt">
                <Button
                  variant="outline"
                  className="w-full border-cream-50/40 text-cream-50 hover:border-cream-50/80"
                >
                  See available puppies
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
