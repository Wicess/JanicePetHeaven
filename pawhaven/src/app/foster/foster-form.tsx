"use client";

import { useActionState } from "react";
import { CheckCircle2, HandHeart } from "lucide-react";
import { applyToFoster, type FosterApplyState } from "@/app/foster/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";

const initial: FosterApplyState = { ok: false };

export function FosterForm({
  defaults,
}: {
  defaults?: { email?: string; name?: string };
}) {
  const [state, action, pending] = useActionState(applyToFoster, initial);

  if (state.ok) {
    return (
      <div className="rounded-3xl border border-sage-dark/30 bg-sage/15 px-6 py-8 text-sage-dark">
        <p className="inline-flex items-center gap-2 font-display text-2xl tracking-tight">
          <CheckCircle2 className="h-5 w-5" />
          Thank you for stepping up.
        </p>
        <p className="mt-2 text-sm">
          Our foster coordinator will reach out within 2 business days to
          schedule a quick intro call.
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
      <div className="grid gap-4 md:grid-cols-2">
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
          <Label htmlFor="capacity">How many dogs at once?</Label>
          <Input
            id="capacity"
            name="capacity"
            type="number"
            min={1}
            max={10}
            defaultValue={1}
          />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <div className="grid gap-2">
          <Label htmlFor="city" required>
            City
          </Label>
          <Input id="city" name="city" required autoComplete="address-level2" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="state" required>
            State
          </Label>
          <Input
            id="state"
            name="state"
            maxLength={2}
            required
            autoComplete="address-level1"
          />
        </div>
      </div>

      <div className="grid gap-3">
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-cream-100/50 px-4 py-3 text-sm">
          <input
            type="checkbox"
            name="hasYard"
            className="h-4 w-4 cursor-pointer rounded border-ink/20 accent-ink"
          />
          <span className="text-ink">I have a yard</span>
        </label>
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-cream-100/50 px-4 py-3 text-sm">
          <input
            type="checkbox"
            name="hasOtherPets"
            className="h-4 w-4 cursor-pointer rounded border-ink/20 accent-ink"
          />
          <span className="text-ink">I have other pets at home</span>
        </label>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="notes">Anything else we should know?</Label>
        <Textarea
          id="notes"
          name="notes"
          rows={4}
          placeholder="Past fostering experience, types of dogs you'd prefer, schedule…"
        />
      </div>

      <Turnstile />
      {errored ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" loading={pending} size="lg">
        <HandHeart className="h-4 w-4" />
        Apply to foster
      </Button>
    </form>
  );
}
