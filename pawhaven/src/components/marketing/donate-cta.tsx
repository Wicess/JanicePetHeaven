import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DonateCta() {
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

          <div className="relative grid gap-8 p-7 sm:gap-10 sm:p-10 md:grid-cols-[1.1fr_1fr] md:items-center md:p-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-cream-50/15 px-3 py-1 text-xs uppercase tracking-[0.18em] backdrop-blur">
                <Heart className="h-3.5 w-3.5" /> Donate
              </span>
              <h2 className="mt-5 font-display text-3xl leading-[1] tracking-tight sm:text-4xl md:text-6xl">
                Care doesn&rsquo;t come cheap. <br />
                Generosity does.
              </h2>
              <p className="mt-4 max-w-xl text-sm text-cream-50/85 sm:text-base">
                Every dollar covers vaccines, spay/neuter surgery, or a few
                extra days of foster care for the dog who isn&rsquo;t ready
                yet.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-2">
                {[25, 50, 100].map((amt) => (
                  <Link
                    key={amt}
                    href={`/donate?amount=${amt}`}
                    className="rounded-2xl border border-cream-50/30 bg-cream-50/10 px-4 py-4 text-center font-display text-2xl backdrop-blur transition hover:bg-cream-50/20"
                  >
                    ${amt}
                  </Link>
                ))}
              </div>
              <Link href="/donate">
                <Button
                  variant="primary"
                  className="w-full bg-cream-50 text-terracotta-dark hover:bg-cream-100"
                >
                  Give monthly
                </Button>
              </Link>
              <Link href="/donate?type=one-time">
                <Button
                  variant="outline"
                  className="w-full border-cream-50/40 text-cream-50 hover:border-cream-50/80"
                >
                  Make a one-time gift
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
