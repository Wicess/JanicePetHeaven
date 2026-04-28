"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { signInAction, type SignInState } from "@/app/sign-in/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";

const initialState: SignInState = { ok: false };

export function SignInForm({ redirectTo }: { redirectTo?: string }) {
  const [state, action, pending] = useActionState(signInAction, initialState);
  const errored = !state.ok && !!state.error;

  return (
    <form action={action} className="grid gap-4">
      <Honeypot />
      {redirectTo ? (
        <input type="hidden" name="redirectTo" value={redirectTo} />
      ) : null}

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
          placeholder="you@home.com"
          invalid={errored}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="name">Your name (optional)</Label>
        <Input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
        />
      </div>

      <Turnstile />

      {errored ? (
        <p className="text-xs text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" loading={pending} size="lg" className="mt-2">
        Continue
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
