"use client";

import * as React from "react";
import { useActionState } from "react";
import { Heart, Lock } from "lucide-react";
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

  const errored = !state.ok && !!state.error;

  return (
    <form action={action} className="grid gap-6">
      <Honeypot />
      <input
        type="hidden"
        name="amountCents"
        value={Math.round(finalAmount * 100)}
      />
      <input type="hidden" name="frequency" value={frequency} />

      <div>
        <Label>Frequency</Label>
        <div className="mt-2 grid grid-cols-2 gap-2 rounded-full border border-ink/10 bg-cream-100 p-1">
          {[
            { v: "ONE_TIME" as const, label: "One-time" },
            { v: "MONTHLY" as const, label: "Monthly" },
          ].map((opt) => (
            <button
              key={opt.v}
              type="button"
              onClick={() => setFrequency(opt.v)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition",
                frequency === opt.v
                  ? "bg-ink text-cream-50"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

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
        <p className="mt-3 text-sm text-ink-muted">
          Giving{" "}
          <span className="font-medium text-ink">
            ${finalAmount.toLocaleString("en-US")}
            {frequency === "MONTHLY" ? " / month" : ""}
          </span>
          .
        </p>
      </div>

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
        {pending ? "Processing…" : `Give $${finalAmount.toLocaleString("en-US")}${frequency === "MONTHLY" ? "/mo" : ""}`}
      </Button>
      <p className="inline-flex items-center justify-center gap-1.5 text-center text-xs text-ink-muted">
        <Lock className="h-3 w-3" /> Demo mode — no card is charged. Production
        swaps in Stripe.
      </p>
    </form>
  );
}
