"use client";

import { useActionState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { rsvpEvent, type RsvpState } from "@/app/events/[slug]/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";

const initial: RsvpState = { ok: false };

export function RsvpForm({
  eventSlug,
  defaults,
}: {
  eventSlug: string;
  defaults?: { email?: string; name?: string };
}) {
  const action = rsvpEvent.bind(null, eventSlug);
  const [state, dispatch, pending] = useActionState(action, initial);

  if (state.ok) {
    return (
      <div className="rounded-2xl border border-sage-dark/30 bg-sage/15 px-4 py-4 text-sage-dark">
        <p className="inline-flex items-center gap-2 font-display text-lg tracking-tight">
          <CheckCircle2 className="h-5 w-5" />
          You&apos;re on the list.
        </p>
        <p className="mt-1 text-sm">
          We&apos;ll send a reminder a day before the event.
        </p>
      </div>
    );
  }

  const errored = !state.ok && !!state.error;

  return (
    <form action={dispatch} className="grid gap-4">
      <Honeypot />
      <div className="grid gap-2">
        <Label htmlFor="name" required>
          Your name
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
      <div className="grid gap-2">
        <Label htmlFor="partySize">How many of you?</Label>
        <Input
          id="partySize"
          name="partySize"
          type="number"
          min={1}
          max={20}
          defaultValue={1}
        />
      </div>

      <Turnstile />

      {errored ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" loading={pending}>
        <Send className="h-4 w-4" />
        RSVP
      </Button>
    </form>
  );
}
