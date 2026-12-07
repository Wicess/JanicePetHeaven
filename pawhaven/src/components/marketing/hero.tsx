"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  FileCheck2,
  MapPin,
  Plane,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/motion/marquee";
import { cn, formatPetAge } from "@/lib/utils";
import { petPath } from "@/lib/pet-path";

interface DeckPet {
  id: string;
  slug: string;
  name: string;
  breedPrimary: string | null;
  breedSecondary: string | null;
  color: string | null;
  ageMonths: number | null;
  primaryPhoto?: { url: string; altText: string | null } | null;
}

interface HeroProps {
  petCount: number;
  /** Published breed programs, from the server (admin-editable). */
  breedCount: number;
  deckPets: DeckPet[];
  /** Phones: the auto-scrolling rail on the video. Falls back to the deck. */
  railPets?: DeckPet[];
  /** Passed from the server: KENNEL's location is admin-edited and a client
   *  component would only ever see the defaults. */
  location: { city: string; region: string };
  /** Only true once a real USDA licence number is saved in settings. */
  licensed?: boolean;
}

/* Real delivery destinations, not invented buyers. The old ticker listed
   made-up adopters ("Maya & Rufus · 2 days ago"); fabricated testimonials are
   banned outright by the FTC's 2024 rule and undercut every other trust
   signal on the page. Each item links to that state's page. */
const DELIVERY_TICKER = [
  { name: "Texas", slug: "texas" },
  { name: "Florida", slug: "florida" },
  { name: "California", slug: "california" },
  { name: "New York", slug: "new-york" },
  { name: "Georgia", slug: "georgia" },
  { name: "Illinois", slug: "illinois" },
  { name: "Pennsylvania", slug: "pennsylvania" },
  { name: "Ohio", slug: "ohio" },
  { name: "Virginia", slug: "virginia" },
  { name: "Washington", slug: "washington" },
];

export function Hero({ petCount, breedCount, deckPets, railPets, location, licensed = false }: HeroProps) {
  // Always render exactly 3 cards. Pad with the same pet if we don't have enough.
  const cards: DeckPet[] = [];
  for (let i = 0; i < 3; i++) {
    cards.push(deckPets[i] ?? deckPets[0]);
  }

  return (
    <section
      className={cn(
        "relative isolate flex flex-col overflow-hidden bg-cream-100",
        /* Fills the viewport minus the 5rem (80px) sticky header — on landscape
           screens only. A portrait iPad Pro is 1024px wide and 1366px tall,
           and filling that left a band of empty cream above and below. */
        "lg:landscape:min-h-[calc(100svh-5rem)]",
      )}
    >
      {/* Ambient backdrop — dotted grid + soft brand orbs for depth */}
      <BackgroundFx />

      {/* Top live ticker */}
      <TopTicker petCount={petCount} breedCount={breedCount} location={location} />

      {/* Main composition — flex-1 so it expands and vertically centers content */}
      <div className="relative flex flex-1 items-center">
        <div className="container py-10 md:py-14 lg:py-12 xl:py-14">
          {/* Side by side from md: stacked, a tablet showed the deck alone on
              its first screen with the headline pushed below the fold. */}
          <div className="grid items-center gap-10 md:grid-cols-[1.15fr_1fr] md:gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14 xl:gap-20">
            {/* LEFT — type, copy, CTAs, trust, stats */}
            {/* Plain div + CSS rise: it used to start at opacity 0 and wait for
                framer-motion to load, which held the phone's largest paint
                (this column's poster and headline) back by ~4 seconds. */}
            <div
              // Centred on phones, where the copy stacks above the deck;
              // left-aligned once it sits beside it.
              className={cn(
                // min-w-0: without it the swipe rail's full scroll width
                // stretched this grid column past the screen.
                "hero-rise relative isolate min-w-0 text-center md:text-left",
                // Bleeds to the screen edges (cancelling the container's
                // padding) so the video fills the phone's width.
                // Also cancels the container's vertical padding so the video
                // runs straight from the header down to the delivery bar.
                "-mx-5 -my-10 px-5 pb-8 pt-10 text-cream-50 [text-shadow:0_1px_14px_rgba(17,17,15,0.4)]",
                "md:mx-0 md:my-0 md:p-0 md:text-ink md:[text-shadow:none]",
              )}
            >
              <MobileHeroVideo />

              {/* Viewport-scaled, but tapered from md where the copy only has
                  half the width to work with. */}
              {/* The H1 carries the query people actually type; the display
                  line underneath is the design. Both are one heading. */}
              <h1>
                <span className="mb-4 block font-mono text-[10px] uppercase tracking-[0.16em] text-cream-50/85 md:mb-5 md:text-xs md:tracking-[0.2em] md:text-ink-muted">
                  French Bulldog, Cavapoo, Poodle &amp; Dachshund puppies for sale
                </span>
                <span className="block font-display text-[clamp(2.75rem,12vw,4.5rem)] leading-[0.9] tracking-tight md:text-[clamp(3.5rem,7.6vw,5.5rem)] lg:text-[clamp(4.5rem,7.4vw,8rem)] lg:leading-[0.86]">
                  <span className="block">Little pieces</span>
                  <span className="block">
                    <em className="italic text-terracotta">of heaven.</em>
                  </span>
                </span>
              </h1>

              <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-cream-50/90 sm:text-lg md:mx-0 md:mt-6 md:max-w-xl md:text-base md:text-ink-muted lg:text-lg">
                Health-tested French Bulldog, Cavapoo, Poodle and Dachshund puppies from a{" "}
                {licensed ? "licensed breeder" : "small home breeder"}
                {location.city && location.region ? ` in ${location.city}, ${location.region}` : ""}. Meet your puppy on a live video
                call, then we drive them to your door or fly them in the cabin
                with a flight nanny — to any of the 50 states.
              </p>

              {/* Stacked, equal-width and centred on phones; side by side from sm. */}
              <div className="mx-auto mt-6 flex w-full max-w-sm flex-col gap-2.5 md:mt-7 md:gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center md:justify-start">
                <Link href="/adopt" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full bg-cream-50 text-ink hover:bg-cream-200 sm:w-auto md:bg-ink md:text-cream-50 md:hover:bg-ink-soft"
                  >
                    <Search className="h-4 w-4" />
                    See available puppies
                  </Button>
                </Link>
                <Link href="/puppies-for-sale" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-cream-50/40 text-cream-50 backdrop-blur-sm hover:border-cream-50 sm:w-auto md:border-ink/15 md:text-ink md:backdrop-blur-none md:hover:border-ink/40"
                  >
                    <MapPin className="h-4 w-4" />
                    Delivery to your state
                  </Button>
                </Link>
              </div>

              {/* Phones: real puppies on top of the video, swipeable. */}
              <MobilePuppyRail pets={railPets ?? deckPets} total={petCount} />

              {/* Trust strip — quiet, mono, brand-ink accents. Plain sans on
                  phones, where tiny tracked caps were hard to read on video. 
                  No separator dots: they dangled at line ends whenever the
                  row wrapped, so spacing alone separates the items. */}
              <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-cream-50/90 md:mt-8 md:justify-start md:gap-x-6 md:font-mono md:text-[10px] md:uppercase md:tracking-[0.18em] md:text-ink-muted">
                <li className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-cream-50 md:text-teal-dark" />
                  OFA &amp; DNA-tested parents
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Plane className="h-3.5 w-3.5 text-cream-50 md:text-teal-dark" />
                  Never shipped as cargo
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <FileCheck2 className="h-3.5 w-3.5 text-cream-50 md:hidden" />
                  Written health guarantee
                </li>
              </ul>

              {/* Stat strip — fractional/data feel */}
              <div className="mx-auto mt-7 grid max-w-xl grid-cols-3 gap-3 border-t border-cream-50/20 pt-5 sm:mt-9 md:border-ink/10 sm:gap-6 sm:pt-7 md:mx-0">
                {/* Live or structural facts only — every number here is true. */}
                <Stat label="Available now" value={petCount} />
                <Stat label="Breeds" value={String(breedCount)} />
                <Stat label="States served" value="50" />
              </div>
            </div>

            {/* RIGHT — match deck. Below md it follows the copy, so the
                headline and CTAs are on a phone's first screen. Inset on
                phones so the fanned-out cards' rotated corners stay on
                screen instead of being clipped by the section. */}
            <div
              className={cn(
                // Phones get the swipe rail on the video instead.
                "relative mx-auto hidden w-[88%] max-w-[360px] md:block",
                "h-[330px] min-[400px]:h-[370px] sm:h-[440px] sm:max-w-[420px]",
                "md:h-[400px] md:w-full md:max-w-[360px]",
                "lg:h-[540px] lg:max-w-[480px] xl:h-[620px] xl:max-w-[540px]",
              )}
            >
              <DeckCard pet={cards[2]} index={2} position="left" />
              <DeckCard pet={cards[1]} index={1} position="right" />
              <DeckCard pet={cards[0]} index={0} position="front" featured />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom marquee — recent adopter pings */}
      <BottomMarquee />
    </section>
  );
}

const PLAY_VIDEO = {
  src: "/videos/puppies-playground.mp4",
  poster: "/videos/puppies-playground-poster.jpg",
};

/* Phones only: the playtime clip runs full-bleed behind the copy. */
function MobileHeroVideo() {
  const reduceMotion = useReducedMotion();
  // The src is only attached on phones so desktop never downloads the clip.
  const [isPhone, setIsPhone] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const conn = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    // Data saver or a slow link: the poster alone, no 1.3 MB clip.
    if (conn?.saveData || /(^|-)2g|3g/.test(conn?.effectiveType ?? "")) return;
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => setIsPhone(mq.matches), 2500);
    };
    // Only once the page itself has finished loading, so the clip never
    // competes with the photos, fonts and scripts the first screen needs.
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    const update = () => setIsPhone(mq.matches);
    mq.addEventListener("change", update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
      mq.removeEventListener("change", update);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="absolute inset-0 -z-10 overflow-hidden bg-ink md:hidden"
    >
      {/* The poster is a real, preloaded image (not a CSS background, which
          the browser only finds after the stylesheet): it is the phone's
          largest paint. Sized for phones only; the wrapper is hidden from md. */}
      <Image
        src={PLAY_VIDEO.poster}
        alt=""
        fill
        priority
        fetchPriority="high"
        quality={70}
        sizes="(max-width: 767px) 100vw, 1px"
        className="object-cover"
      />
      {isPhone ? (
        <video
          src={PLAY_VIDEO.src}
          autoPlay={!reduceMotion}
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
      {/* Scrim: darker at the top and bottom where the small type sits,
          lighter through the middle so the puppies still read. */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/30 to-ink/75" />
    </div>
  );
}

function useReducedMotion() {
  const [reduce, setReduce] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduce;
}

// Auto-scroll speed for the phone rail, in px per second.
const RAIL_SPEED = 28;
// How long the rail waits after a touch before drifting again.
const RAIL_RESUME_MS = 2500;

function MobilePuppyRail({
  pets,
  total,
}: {
  pets: DeckPet[];
  total: number;
}) {
  const reduceMotion = useReducedMotion();
  const railRef = React.useRef<HTMLUListElement>(null);

  const unique = pets.filter(
    (p, i) => p && pets.findIndex((q) => q?.slug === p.slug) === i,
  );

  /* Constant drift that still scrolls by hand. The list is rendered twice;
     once the first copy has scrolled out of view we jump back by its width,
     which looks identical, so the loop never ends. Any touch, wheel or
     pointer pauses the drift and it resumes once the hand lets go. */
  React.useEffect(() => {
    const el = railRef.current;
    if (!el || reduceMotion || unique.length === 0) return;

    let raf = 0;
    let last = 0;
    let pos = el.scrollLeft;
    let paused = false;
    let visible = true;
    let resumeTimer: ReturnType<typeof setTimeout> | undefined;

    // One full copy: from the first card to the first card of the clone.
    const loopWidth = () => {
      const first = el.children[0] as HTMLElement | undefined;
      const clone = el.children[unique.length + 1] as HTMLElement | undefined;
      return first && clone ? clone.offsetLeft - first.offsetLeft : el.scrollWidth / 2;
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 64) : 0;
      last = now;
      if (!paused && visible) {
        pos += (RAIL_SPEED * dt) / 1000;
        if (pos >= loopWidth()) pos -= loopWidth();
        el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(tick);
    };

    const pause = () => {
      paused = true;
      clearTimeout(resumeTimer);
    };
    const resumeSoon = () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        // Pick up from wherever the hand left it, wrapped into the loop.
        pos = el.scrollLeft % loopWidth();
        el.scrollLeft = pos;
        last = 0;
        paused = false;
      }, RAIL_RESUME_MS);
    };
    // A hand scroll (momentum included) keeps pushing the resume back.
    const onScroll = () => {
      if (paused) resumeSoon();
    };
    const onWheel = () => {
      pause();
      resumeSoon();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
    });
    io.observe(el);

    el.addEventListener("pointerdown", pause);
    el.addEventListener("touchstart", pause, { passive: true });
    el.addEventListener("pointerup", resumeSoon);
    el.addEventListener("touchend", resumeSoon);
    el.addEventListener("pointercancel", resumeSoon);
    el.addEventListener("wheel", onWheel, { passive: true });
    el.addEventListener("scroll", onScroll, { passive: true });
    // Hold still for a beat on load so the first card is seen whole before
    // the drift starts (it used to be mid-card by the time anyone looked).
    paused = true;
    const startTimer = setTimeout(() => {
      if (!resumeTimer) paused = false;
    }, 2000);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(startTimer);
      clearTimeout(resumeTimer);
      io.disconnect();
      el.removeEventListener("pointerdown", pause);
      el.removeEventListener("touchstart", pause);
      el.removeEventListener("pointerup", resumeSoon);
      el.removeEventListener("touchend", resumeSoon);
      el.removeEventListener("pointercancel", resumeSoon);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("scroll", onScroll);
    };
  }, [reduceMotion, unique.length]);

  if (unique.length === 0) return null;

  // 58% wide so the next card peeks in and invites a swipe.
  const item = "w-[58%] shrink-0 min-[480px]:w-[40%]";

  const renderSet = (copy: number) => {
    // The second copy only exists for the seamless loop: hide it from
    // screen readers and keyboard focus.
    const dup = copy > 0;
    return (
      <React.Fragment key={copy}>
        {unique.map((pet, i) => {
          const breed =
            [pet.breedPrimary, pet.breedSecondary]
              .filter(Boolean)
              .join(" · ") || "Mixed breed";
          return (
            <li key={`${copy}-${pet.slug}`} className={item} aria-hidden={dup || undefined}>
              <Link
                href={petPath(pet)}
                tabIndex={dup ? -1 : undefined}
                draggable={false}
                className="group block overflow-hidden rounded-2xl bg-cream-50 text-left text-ink shadow-[0_18px_40px_-20px_rgba(0,0,0,0.6)] transition-transform [text-shadow:none] active:scale-[0.98]"
              >
                <div className="relative aspect-[4/5] bg-cream-200">
                  {pet.primaryPhoto ? (
                    <Image
                      src={pet.primaryPhoto.url}
                      alt={dup ? "" : (pet.primaryPhoto.altText ?? pet.name)}
                      fill
                      draggable={false}
                      priority={!dup && i === 0}
                      sizes="(max-width: 480px) 58vw, 40vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="px-3 pb-3 pt-2.5">
                  <p className="truncate font-display text-base leading-tight tracking-tight">
                    {pet.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">
                    {breed} · {formatPetAge(pet.ageMonths)}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
        <li className={item} aria-hidden={dup || undefined}>
          <Link
            href="/adopt"
            tabIndex={dup ? -1 : undefined}
            draggable={false}
            className="flex h-full flex-col justify-between rounded-2xl border border-cream-50/30 bg-cream-50/10 p-4 text-left backdrop-blur-md transition hover:bg-cream-50/15"
          >
            <span className="font-display text-2xl leading-tight tracking-tight">
              See all {total} puppies
            </span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-cream-50 text-ink">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </li>
      </React.Fragment>
    );
  };

  return (
    <div className="mt-8 md:hidden">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Available now</p>
        <Link
          href="/adopt"
          className="inline-flex items-center gap-1 text-sm text-cream-50/85 transition hover:text-cream-50"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* No scroll-snap: snapping fights the continuous drift. Each copy
          ends with the same gap so the loop seam is invisible. */}
      <ul
        ref={railRef}
        aria-label="Available puppies"
        className="-mx-5 mt-3 flex gap-3 overflow-x-auto overscroll-x-contain px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {renderSet(0)}
        {reduceMotion ? null : renderSet(1)}
      </ul>
    </div>
  );
}

function BackgroundFx() {
  return (
    <>
      {/* Dotted grid texture — subtle, futuristic */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:radial-gradient(circle,#11110F_1px,transparent_1px)] [background-size:22px_22px]"
      />
      {/* Brand orb — teal, top-left */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-teal/20 [mask-image:radial-gradient(closest-side,#000,transparent)] lg:opacity-70"
      />
      {/* Brand orb — terracotta, bottom-right */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-[24rem] h-[460px] w-[460px] rounded-full bg-terracotta/15 [mask-image:radial-gradient(closest-side,#000,transparent)] lg:opacity-80"
      />
    </>
  );
}

function TopTicker({
  petCount,
  breedCount,
  location,
}: {
  petCount: number;
  breedCount: number;
  location: { city: string; region: string };
}) {
  return (
    <div className="relative hidden border-b border-ink/10 sm:block">
      <div className="container flex h-10 items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
        <span className="inline-flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          <span className="hidden sm:inline">LIVE ·</span>
          {petCount} puppies available · {breedCount} breeds
        </span>
        <span className="hidden md:inline">
          Delivered to all 50 states · Never cargo
        </span>
        {location.city && location.region ? (
          <>
            <span className="hidden font-medium text-ink sm:inline md:hidden">
              {location.city}, {location.region}
            </span>
            <span className="font-medium text-ink sm:hidden">
              {location.region}
            </span>
          </>
        ) : (
          <span className="font-medium text-ink md:hidden">Never cargo</span>
        )}
      </div>
    </div>
  );
}

function BottomMarquee() {
  return (
    <div className="relative border-t border-ink/10 bg-cream-50/60 backdrop-blur-sm">
      <div className="container flex h-10 items-center gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
        <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-ink">
          <span className="h-1 w-1 rounded-full bg-terracotta" />
          Delivering to
        </span>
        <Marquee
          duration={42}
          className="flex-1"
          itemClassName="px-0"
          items={DELIVERY_TICKER.map((st) => (
            <Link
              key={st.slug}
              href={`/puppies-for-sale/${st.slug}`}
              className="whitespace-nowrap transition hover:text-ink"
            >
              Puppies for sale in {st.name}
            </Link>
          ))}
          separator={
            <span aria-hidden className="text-ink/25">
              ◆
            </span>
          }
        />
        <Link
          href="/puppies-for-sale"
          className="hidden shrink-0 items-center gap-2 text-ink transition hover:text-terracotta-dark sm:inline-flex"
        >
          <ArrowRight className="h-3 w-3" />
          All 50 states
        </Link>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-cream-50/75 sm:tracking-[0.18em] md:text-ink-muted">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl leading-none tracking-tight sm:text-3xl">
        {value}
      </p>
    </div>
  );
}

function DeckCard({
  pet,
  index,
  position,
  featured,
}: {
  pet: DeckPet | undefined;
  index: number;
  position: "front" | "left" | "right";
  featured?: boolean;
}) {
  if (!pet) return null;

  const placement = {
    /* Centred with inset-x-0 + mx-auto, not left-1/2 + -translate-x-1/2:
       framer-motion writes its own inline `transform` for y/rotate, which
       silently replaced the translate and shoved this card half its width
       to the right, off the edge of the deck. */
    front: "inset-x-0 bottom-0 z-30 mx-auto w-[60%] sm:w-[58%] md:w-[66%] lg:w-[62%]",
    // Inset a few percent: rotated, a card's corner swings past its box and
    // was poking off the screen edge whenever the deck filled its column.
    // Below md the back cards hug the edges and the front card is narrower,
    // so all three puppies show instead of two thin slivers.
    left: "top-6 left-[2%] z-10 w-[50%] md:top-2 md:left-[3%] md:w-[56%] lg:left-[5%] lg:w-[46%]",
    right: "top-10 right-[2%] z-20 w-[50%] md:top-6 md:right-[3%] md:w-[56%] lg:right-[6%] lg:w-[46%]",
  }[position];

  const rotate = {
    front: -2,
    left: -9,
    right: 7,
  }[position];

  const breed =
    [pet.breedPrimary, pet.breedSecondary].filter(Boolean).join(" · ") ||
    "Mixed breed";

  return (
    <div
      className={cn("hero-card-in absolute", placement)}
      style={
        {
          "--r": `${rotate}deg`,
          transform: `rotate(${rotate}deg)`,
          transformOrigin: "center bottom",
          animationDelay: `${0.25 + index * 0.12}s`,
        } as React.CSSProperties
      }
    >
      {/* Full-bleed photo card: the puppy fills the whole card and the name
          sits on a soft scrim, like a printed photo rather than a form. */}
      <Link
        href={petPath(pet)}
        aria-label={`Meet ${pet.name}`}
        className={cn(
          "group relative block aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-cream-200",
          "ring-[5px] ring-cream-50 transition duration-500",
          featured
            ? "shadow-[0_40px_80px_-30px_rgba(17,17,15,0.55)] hover:-translate-y-1.5 hover:shadow-[0_50px_90px_-30px_rgba(17,17,15,0.6)]"
            : "shadow-[0_24px_50px_-28px_rgba(17,17,15,0.45)]",
        )}
      >
        {pet.primaryPhoto ? (
          <Image
            src={pet.primaryPhoto.url}
            alt={pet.primaryPhoto.altText ?? pet.name}
            fill
            priority={featured}
            quality={90}
            sizes="(max-width: 768px) 70vw, (max-width: 1024px) 260px, 340px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : null}

        {/* Back cards recede so the featured puppy reads first. */}
        {!featured ? (
          <div aria-hidden className="absolute inset-0 bg-cream-50/15" />
        ) : null}

        {featured ? (
          <>
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-cream-50/90 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ink shadow-sm backdrop-blur">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terracotta opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-terracotta" />
              </span>
              Featured match
            </span>

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 via-ink/35 to-transparent px-4 pb-4 pt-16 text-left text-cream-50">
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-display text-2xl leading-none tracking-tight lg:text-3xl">
                    {pet.name}
                  </p>
                  <p className="mt-1.5 truncate text-xs text-cream-50/80">
                    {breed} · {formatPetAge(pet.ageMonths)}
                  </p>
                </div>
                <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full bg-cream-50 text-ink transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </>
        ) : null}
      </Link>
    </div>
  );
}
