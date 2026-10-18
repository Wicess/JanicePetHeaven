"use client";

import { useActionState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  subscribeNewsletter,
  type NewsletterState,
} from "@/app/actions/newsletter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";

const initial: NewsletterState = { ok: false };

export function NewsletterForm({ source }: { source?: string }) {
  const [state, action, pending] = useActionState(
    subscribeNewsletter,
    initial,
  );

  if (state.ok) {
    return (
      <p className="inline-flex items-center gap-2 rounded-full bg-sage/30 px-4 py-3 text-sm text-sage-dark">
        <CheckCircle2 className="h-4 w-4" />
        Thanks — we&apos;ll be in touch.
      </p>
    );
  }

  const errored = !state.ok && !!state.error;

  return (
    <form action={action} className="flex flex-col gap-2">
      <Honeypot />
      {source ? <input type="hidden" name="source" value={source} /> : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="email"
          name="email"
          required
          placeholder="you@home.com"
          aria-label="Email address"
          autoComplete="email"
          // sm:flex-1 only: in the stacked (column) layout flex-1 sets a zero
          // height basis and squashed the field to 23px.
          className="sm:flex-1"
          invalid={errored}
        />
        <Button type="submit" loading={pending}>
          Subscribe
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
      <Turnstile />
      {errored ? (
        <p className="text-xs text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
