"use client";

import { useActionState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { placeOrder, type CheckoutState } from "@/app/checkout/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const initial: CheckoutState = { ok: false };

export function CheckoutForm({
  defaults,
}: {
  defaults?: { email?: string; name?: string };
}) {
  const [state, action, pending] = useActionState(placeOrder, initial);
  const errored = !state.ok && !!state.error;

  return (
    <form action={action} className="grid gap-6">
      <Section title="Contact">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Email" htmlFor="email" required>
            <Input
              id="email"
              name="email"
              type="email"
              required
              defaultValue={defaults?.email ?? ""}
              autoComplete="email"
            />
          </Field>
          <Field label="Full name" htmlFor="name" required>
            <Input
              id="name"
              name="name"
              required
              defaultValue={defaults?.name ?? ""}
              autoComplete="name"
            />
          </Field>
        </div>
      </Section>

      <Section title="Shipping">
        <Field label="Address" htmlFor="addressLine1" required>
          <Input id="addressLine1" name="addressLine1" required autoComplete="address-line1" />
        </Field>
        <Field label="Apt / suite" htmlFor="addressLine2">
          <Input id="addressLine2" name="addressLine2" autoComplete="address-line2" />
        </Field>
        <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
          <Field label="City" htmlFor="city" required>
            <Input id="city" name="city" required autoComplete="address-level2" />
          </Field>
          <Field label="State" htmlFor="state" required>
            <Input
              id="state"
              name="state"
              maxLength={2}
              required
              autoComplete="address-level1"
            />
          </Field>
          <Field label="ZIP" htmlFor="postalCode" required>
            <Input
              id="postalCode"
              name="postalCode"
              required
              autoComplete="postal-code"
            />
          </Field>
        </div>
      </Section>

      <Section title="Anything we should know?">
        <Textarea
          id="notes"
          name="notes"
          rows={3}
          placeholder="Gate code, delivery notes, etc. Optional."
        />
      </Section>

      {errored ? (
        <p
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}

      <Button type="submit" loading={pending} size="lg" className="w-full">
        <Lock className="h-4 w-4" />
        {pending ? "Placing order…" : "Place order"}
        <ArrowRight className="h-4 w-4" />
      </Button>

      <p className="text-center text-xs text-ink-muted">
        No payment is taken here. We send your invoice and payment details
        to your chat and email, and ship once payment arrives.
      </p>
    </form>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-ink/10 bg-cream-50 p-6 md:p-8">
      <h2 className="border-b border-ink/10 pb-4 font-display text-xl tracking-tight">
        {title}
      </h2>
      <div className="mt-5 flex flex-col gap-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={htmlFor} required={required}>
        {label}
      </Label>
      {children}
    </div>
  );
}
