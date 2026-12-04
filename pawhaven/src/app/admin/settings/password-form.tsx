"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { changeOwnPassword, type PasswordState } from "./password-actions";

const initial: PasswordState = { status: "idle" };

export function PasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(changeOwnPassword, initial);
  const [show, setShow] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const bad = state.status === "error" ? state.field : undefined;

  // Clear the fields once the change is saved; never leave passwords sitting in the form.
  useEffect(() => {
    if (state.status === "saved") formRef.current?.reset();
  }, [state]);

  const field = (name: "current" | "next" | "confirm", label: string, autoComplete: string, hint?: string) => (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <Input
        name={name}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        required
        invalid={bad === name}
        aria-describedby={hint ? `${name}-pw-hint` : undefined}
      />
      {hint ? (
        <span id={`${name}-pw-hint`} className="text-xs text-ink-muted">
          {hint}
        </span>
      ) : null}
    </label>
  );

  return (
    <form ref={formRef} action={action} className="grid gap-5">
      {/* Lets password managers file the new password under the right account. */}
      <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]">
          {field("current", "Current password", "current-password")}
        </div>
        {field("next", "New password", "new-password", "At least 10 characters. A short phrase is easiest to remember.")}
        {field("confirm", "Repeat new password", "new-password")}
      </div>

      <label className="inline-flex w-fit cursor-pointer items-center gap-2 text-sm text-ink-muted">
        <input type="checkbox" className="sr-only" checked={show} onChange={(e) => setShow(e.target.checked)} />
        {show ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
        {show ? "Hide passwords" : "Show passwords"}
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" loading={pending}>
          Change password
        </Button>
        {state.status === "saved" ? (
          <p role="status" className="inline-flex items-center gap-2 text-sm text-sage-dark">
            <CheckCircle2 className="h-4 w-4" /> Password changed.
            {state.signedOutOthers > 0
              ? ` Signed out ${state.signedOutOthers} other device${state.signedOutOthers === 1 ? "" : "s"}.`
              : ""}
          </p>
        ) : null}
        {state.status === "error" ? (
          <p role="alert" className="text-sm text-red-600">
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
