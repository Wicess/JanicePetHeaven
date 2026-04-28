"use client";

import * as React from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ClipboardList, Coffee, House, Search } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { WordReveal } from "@/components/motion/word-reveal";

const STEPS = [
  {
    n: "01",
    icon: Search,
    title: "Search",
    body: "Filter by breed, size, energy, and compatibility. Save dogs and get alerts when new matches arrive.",
  },
  {
    n: "02",
    icon: ClipboardList,
    title: "Apply",
    body: "Five short steps. Autosaved as you go. Most applications take under 10 minutes.",
  },
  {
    n: "03",
    icon: Coffee,
    title: "Meet",
    body: "Visit in person or by video chat with the foster family — no awkward shelter visit required.",
  },
  {
    n: "04",
    icon: House,
    title: "Bring home",
    body: "Sign your contract, pay the fee, head home with a starter kit and a 3-day check-in plan.",
  },
];

export function StickyProcess() {
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  return (
    <section
      ref={ref}
      className="relative border-t border-ink/10"
      style={{ height: `${(STEPS.length + 1) * 100}vh` }}
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden bg-cream-100">
        <div className="container">
          <div className="mb-12">
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              How adoption works
            </span>
            <Reveal as="h2" className="mt-3 max-w-3xl font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
              <span>
                Four steps,{" "}
                <em className="italic text-terracotta">no maze.</em>
              </span>
            </Reveal>
          </div>

          <div className="relative h-[44vh] md:h-[48vh]">
            {STEPS.map((step, i) => (
              <Step
                key={step.n}
                progress={scrollYProgress}
                index={i}
                total={STEPS.length}
                step={step}
              />
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-ink-muted">
            <span>Step</span>
            <ProgressBar progress={scrollYProgress} />
            <span className="font-mono">/{STEPS.length}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Step({
  progress,
  index,
  total,
  step,
}: {
  progress: MotionValue<number>;
  index: number;
  total: number;
  step: (typeof STEPS)[number];
}) {
  // Each step occupies a window of the scroll. With +1 in section height,
  // the first window is 0..1/(n+1), second 1/(n+1)..2/(n+1), etc.
  const windowSize = 1 / (total + 1);
  const start = index * windowSize;
  const peak = start + windowSize * 0.5;
  const end = start + windowSize;

  const opacity = useTransform(
    progress,
    [start - 0.05, peak, end + 0.05],
    [0, 1, 0],
  );
  const y = useTransform(progress, [start, peak, end], [80, 0, -80]);
  const scale = useTransform(progress, [start, peak, end], [0.92, 1, 0.92]);

  const Icon = step.icon;

  return (
    <motion.div
      style={{ opacity, y, scale }}
      className="absolute inset-0 grid items-center gap-10 md:grid-cols-[auto_1fr]"
    >
      <div className="flex flex-col items-start gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-cream-200 text-ink">
          <Icon className="h-6 w-6" aria-hidden />
        </span>
        <span className="font-mono text-sm uppercase tracking-[0.18em] text-ink-muted">
          Step {step.n}
        </span>
      </div>
      <div>
        <p className="font-display text-6xl leading-[0.95] tracking-tight md:text-8xl">
          {step.title}.
        </p>
        <p className="mt-6 max-w-xl text-lg text-ink-muted md:text-xl">
          {step.body}
        </p>
      </div>
    </motion.div>
  );
}

function ProgressBar({ progress }: { progress: MotionValue<number> }) {
  const scaleX = useTransform(progress, [0, 1], [0, 1]);
  return (
    <span className="relative mx-4 h-px flex-1 bg-ink/10">
      <motion.span
        style={{ scaleX, transformOrigin: "left" }}
        className="absolute inset-0 bg-ink"
      />
    </span>
  );
}

export { STEPS as PROCESS_STEPS };
