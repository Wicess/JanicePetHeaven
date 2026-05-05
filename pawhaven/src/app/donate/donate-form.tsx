"use client";

import * as React from "react";
import { useActionState } from "react";
import {
  Heart,
  Lock,
  Repeat,
  ShieldCheck,
  Stethoscope,
  Truck,
} from "lucide-react";
import { donate, type DonateState } from "@/app/donate/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";
import { cn } from "@/lib/utils";

const PRESETS = [25, 50, 100, 250];

const initial: DonateState = { ok: false };

/** Map an amount → a concrete impact statement so the user sees what their gift does. */
function impactFor(
  amount: number,
  frequency: "ONE_TIME" | "MONTHLY",
): { title: string; body: string; icon: React.ComponentType<{ className?: string }> } {
  if (frequency === "MONTHLY") {
    if (amount >= 100)
      return {
        title: "Sponsors a foster placement, monthly.",
        body: "Your sustained gift covers food, supplies, and check-ins for one foster dog every month.",
        icon: Heart,
      };
    if (amount >= 50)
      return {
        title: "Underwrites two vaccine series each month.",
        body: "Sustained vaccination coverage as new dogs arrive in our network.",
        icon: Stethoscope,
      };
    if (amount >= 25)
      return {
        title: "Keeps the medical fund replenished.",
        body: "Recurring support is what lets us say yes to the next dog who needs us.",
        icon: Repeat,
      };
    return {
      title: "Every monthly dollar adds up.",
      body: "Recurring gifts are the backbone of our medical and foster funds.",
      icon: Repeat,
    };
  }
  // ONE_TIME
  if (amount >= 500)
    return {
      title: "Funds an emergency surgery.",
      body: "Hit-by-car, broken-leg, parvo — these are the cases your gift makes possible.",
      icon: Stethoscope,
    };
  if (amount >= 250)
    return {
      title: "Covers a full spay/neuter surgery.",
      body: "Includes pre-op exam, surgery, and post-op recovery for one dog.",
      icon: Stethoscope,
    };
  if (amount >= 100)
    return {
      title: "Pays for one week of foster care.",
      body: "Food, supplies, and weekly check-ins for a dog in foster while they wait.",
      icon: Heart,
    };
  if (amount >= 50)
    return {
      title: "Funds vaccines + microchip for one dog.",
      body: "Two essentials before any dog can be adopted out.",
      icon: ShieldCheck,
    };
  if (amount >= 25)
    return {
      title: "Covers a full vaccine series.",
      body: "DHPP, rabies, bordetella — the full set, for one dog.",
      icon: Stethoscope,
    };
  return {
    title: "Every dollar gets a dog closer to home.",
    body: "Smaller gifts add up fast — they fund the supplies fosters use every day.",
    icon: Truck,
  };
}

export function DonateForm({
  defaults,
  initialAmount = 50,
  initialFrequency = "ONE_TIME",
}: {
  defaults?: { email?: string; name?: string };
  initialAmount?: number;
  initialFrequency?: "ONE_TIME" | "MONTHLY";
}) {
  const [state, action, pending] = useActionState(donate, initial);
  const [amount, setAmount] = React.useState<number>(initialAmount);
  const [custom, setCustom] = React.useState<string>("");
  const [frequency, setFrequency] = React.useState<"ONE_TIME" | "MONTHLY">(
    initialFrequency,
  );

  const finalAmount = custom ? Math.max(5, Number(custom) || 0) : amount;
  const impact = impactFor(finalAmount, frequency);
  const errored = !state.ok && !!state.error;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
      {/* ── FORM ── */}
      <form action={action} className="grid gap-6">
        <Honeypot />
        <input
          type="hidden"
          name="amountCents"
          value={Math.round(finalAmount * 100)}
        />
        <input type="hidden" name="frequency" value={frequency} />

        {/* Frequency */}
        <div>
          <Label>Frequency</Label>
          <div className="mt-2 grid grid-cols-2 gap-2 rounded-full border border-ink/10 bg-cream-100 p-1">
            {[
              { v: "ONE_TIME" as const, label: "One-time" },
              { v: "MONTHLY" as const, label: "Monthly", badge: "2× impact" },
            ].map((opt) => (
              <button
                key={opt.v}
                type="button"
                onClick={() => setFrequency(opt.v)}
                className={cn(
                  "relative inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition",
                  frequency === opt.v
                    ? "bg-ink text-cream-50"
                    : "text-ink-muted hover:text-ink",
                )}
              >
                {opt.label}
                {opt.badge ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider",
                      frequency === opt.v
                        ? "bg-terracotta text-cream-50"
                        : "bg-terracotta/15 text-terracotta-dark",
                    )}
                  >
                    {opt.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>

        {/* Amount */}
        <div>
          <Label>Amount</Label>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setAmount(p);
                  setCustom("");
                }}
                className={cn(
                  "rounded-2xl border px-4 py-4 text-center font-display text-2xl transition",
                  amount === p && !custom
                    ? "border-ink bg-ink text-cream-50"
                    : "border-ink/10 bg-cream-50 text-ink hover:border-ink/40",
                )}
              >
                ${p}
              </button>
            ))}
          </div>
          <div className="mt-3 grid gap-2">
            <Label htmlFor="custom">Or a custom amount (USD)</Label>
            <Input
              id="custom"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              inputMode="numeric"
              placeholder="$"
            />
          </div>
        </div>

        {/* Donor info */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="donorName" required>
              Name
            </Label>
            <Input
              id="donorName"
              name="donorName"
              required
              defaultValue={defaults?.name ?? ""}
              autoComplete="name"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="donorEmail" required>
              Email
            </Label>
            <Input
              id="donorEmail"
              name="donorEmail"
              type="email"
              required
              defaultValue={defaults?.email ?? ""}
              autoComplete="email"
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="message">Note (optional)</Label>
          <Textarea
            id="message"
            name="message"
            rows={3}
            placeholder="In honor of, in memory of, or just a hello."
          />
        </div>

        <Turnstile />

        {errored ? (
          <p className="text-sm text-red-600" role="alert">
            {state.error}
          </p>
        ) : null}

        <Button type="submit" loading={pending} size="lg" variant="terracotta">
          <Heart className="h-4 w-4" />
          {pending
            ? "Processing…"
            : `Give $${finalAmount.toLocaleString("en-US")}${frequency === "MONTHLY" ? "/mo" : ""}`}
        </Button>
        <p className="inline-flex items-center justify-center gap-1.5 text-center text-xs text-ink-muted">
          <Lock className="h-3 w-3" />
          Demo mode — no card is charged. Production swaps in Stripe.
        </p>
      </form>

      {/* ── LIVE IMPACT PREVIEW ── */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="overflow-hidden rounded-[1.5rem] border border-terracotta/20 bg-gradient-to-br from-terracotta/[0.10] via-cream-50 to-cream-100 p-6 md:p-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-terracotta-dark">
            Your impact
          </p>
          <p className="mt-3 font-display text-5xl leading-none tracking-tight text-ink md:text-6xl">
            ${finalAmount.toLocaleString("en-US")}
            <span className="ml-1 text-base font-medium text-ink-muted md:text-lg">
              {frequency === "MONTHLY" ? "/ month" : ""}
            </span>
          </p>

          <div className="mt-5 flex items-start gap-3 rounded-2xl bg-cream-50/80 p-4 backdrop-blur">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-terracotta/15 text-terracotta-dark">
              <impact.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-base leading-tight tracking-tight text-ink">
                {impact.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {impact.body}
              </p>
            </div>
          </div>

          {frequency === "ONE_TIME" ? (
            <button
              type="button"
              onClick={() => setFrequency("MONTHLY")}
              className="mt-4 flex w-full items-center gap-2 rounded-2xl border border-dashed border-terracotta/40 bg-cream-50/50 p-3 text-left text-xs text-ink-muted transition hover:border-terracotta hover:bg-cream-50"
            >
              <Repeat className="h-3.5 w-3.5 shrink-0 text-terracotta-dark" />
              <span>
                <strong className="text-ink">Make it monthly</strong> — recurring
                gifts are what sustain medical care year-round.
              </span>
            </button>
          ) : null}

          <ul className="mt-5 grid gap-2 border-t border-ink/10 pt-4 text-xs text-ink-muted">
            <li className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-sage-dark" />
              501(c)(3) — fully tax-deductible
            </li>
            <li className="inline-flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 text-sage-dark" />
              Stripe-secured · we never store your card
            </li>
            <li className="inline-flex items-center gap-2">
              <Heart className="h-3.5 w-3.5 text-sage-dark" />
              92¢ of every dollar goes directly to dogs
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
