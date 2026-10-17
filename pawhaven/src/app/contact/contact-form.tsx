"use client";

import { useActionState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { submitContact, type ContactState } from "@/app/contact/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";

const initial: ContactState = { ok: false };

export function ContactForm({
  defaultSubject,
}: {
  defaultSubject?: string;
}) {
  const [state, action, pending] = useActionState(submitContact, initial);

  if (state.ok) {
    return (
      <div className="rounded-3xl border border-sage-dark/30 bg-sage/15 px-6 py-8 text-sage-dark">
        <p className="inline-flex items-center gap-2 font-display text-2xl tracking-tight">
          <CheckCircle2 className="h-5 w-5" />
          Message received.
        </p>
        <p className="mt-2 text-sm">
          A real person reads every message. We&apos;ll respond within two
          business days.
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
          <Input id="name" name="name" required autoComplete="name" />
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
            autoComplete="email"
          />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="subject">Subject</Label>
          <Input
            id="subject"
            name="subject"
            defaultValue={defaultSubject ?? ""}
            placeholder="A puppy, upcoming litters, delivery, …"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="body" required>
          Message
        </Label>
        <Textarea id="body" name="body" rows={6} required />
      </div>
      <Turnstile />
      {errored ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" loading={pending} size="lg">
        <Send className="h-4 w-4" />
        Send message
      </Button>
    </form>
  );
}
