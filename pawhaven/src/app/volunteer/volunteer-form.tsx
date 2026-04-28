"use client";

import { useActionState } from "react";
import { CheckCircle2, Users } from "lucide-react";
import {
  applyToVolunteer,
  type VolunteerApplyState,
} from "@/app/volunteer/actions";
import { VOLUNTEER_SKILLS } from "@/lib/volunteer-skills";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";

const initial: VolunteerApplyState = { ok: false };

export function VolunteerForm({
  defaults,
}: {
  defaults?: { email?: string; name?: string };
}) {
  const [state, action, pending] = useActionState(applyToVolunteer, initial);

  if (state.ok) {
    return (
      <div className="rounded-3xl border border-sage-dark/30 bg-sage/15 px-6 py-8 text-sage-dark">
        <p className="inline-flex items-center gap-2 font-display text-2xl tracking-tight">
          <CheckCircle2 className="h-5 w-5" />
          You&apos;re on the list.
        </p>
        <p className="mt-2 text-sm">
          Our volunteer lead will email you within a few days about
          orientation.
        </p>
      </div>
    );
  }

  const errored = !state.ok && !!state.error;

  return (
    <form action={action} className="grid gap-5">
      <Honeypot />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="name" required>
            Name
          </Label>
          <Input
            id="name"
            name="name"
            required
            defaultValue={defaults?.name ?? ""}
            autoComplete="name"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email" required>
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            defaultValue={defaults?.email ?? ""}
            autoComplete="email"
          />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-[2fr_2fr_1fr]">
        <div className="grid gap-2">
          <Label htmlFor="phone" required>
            Phone
          </Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" autoComplete="address-level2" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="state">State</Label>
          <Input
            id="state"
            name="state"
            maxLength={2}
            autoComplete="address-level1"
          />
        </div>
      </div>

      <div>
        <Label>What can you help with?</Label>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {VOLUNTEER_SKILLS.map((s) => (
            <label
              key={s}
              className="flex cursor-pointer items-center gap-2 rounded-2xl bg-cream-100/50 px-3 py-2 text-sm"
            >
              <input
                type="checkbox"
                name={`skill:${s}`}
                className="h-4 w-4 cursor-pointer rounded border-ink/20 accent-ink"
              />
              <span className="text-ink">{s}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="availability">Availability</Label>
        <Textarea
          id="availability"
          name="availability"
          rows={3}
          placeholder="Weekday evenings, weekend mornings, two hours per week, …"
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="notes">Anything else?</Label>
        <Textarea id="notes" name="notes" rows={3} />
      </div>

      <Turnstile />
      {errored ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" loading={pending} size="lg">
        <Users className="h-4 w-4" />
        Apply to volunteer
      </Button>
    </form>
  );
}
