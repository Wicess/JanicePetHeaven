"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import {
  applicationSchema,
  APPLICATION_DEFAULTS,
  type ApplicationValues,
} from "@/lib/application-schema";
import { submitApplication, type SubmitResult } from "@/app/apply/[slug]/actions";
import { Input } from "@/components/ui/input";
import { Label, FieldError } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "@/lib/security-fields";

/**
 * Contact details, on one screen.
 *
 * The five-step wizard this replaces asked about twenty questions and carried
 * a stepper, per-step validation and a back button to move between them. None
 * of that is needed for six fields: a stepper over a single screen is chrome
 * describing progress the visitor can already see.
 *
 * The localStorage draft survives, because a mistyped email that costs someone
 * their answers is the one failure worth engineering against even on a short
 * form.
 */
export function ApplyForm({
  petSlug,
  petName,
}: {
  petSlug: string;
  petName: string;
}) {
  const storageKey = `pawhaven:apply:${petSlug}`;
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, startTransition] = React.useTransition();

  const form = useForm<ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: APPLICATION_DEFAULTS,
    mode: "onTouched",
  });
  const { register, formState } = form;
  const e = formState.errors;

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) form.reset({ ...APPLICATION_DEFAULTS, ...JSON.parse(raw) });
    } catch {
      // A corrupt draft should never block the form — fall back to defaults.
    }
  }, [form, storageKey]);

  React.useEffect(() => {
    const sub = form.watch((values) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(values));
      } catch {
        // Private browsing and full quotas both throw; the form still works.
      }
    });
    return () => sub.unsubscribe();
  }, [form, storageKey]);

  const formRef = React.useRef<HTMLFormElement>(null);

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    const honeypot =
      (formRef.current?.elements.namedItem(
        HONEYPOT_FIELD,
      ) as HTMLInputElement | null)?.value ?? "";
    const turnstileToken =
      (formRef.current?.elements.namedItem(
        TURNSTILE_FIELD,
      ) as HTMLInputElement | null)?.value ?? null;
    startTransition(async () => {
      const result = (await submitApplication(petSlug, values, {
        honeypot,
        turnstileToken,
      })) as SubmitResult | undefined;
      if (result && !result.ok) {
        setServerError(result.error);
        return;
      }
      // On success the server action redirects, clearing this client state.
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    });
  });

  return (
    <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-8">
      <Honeypot />

      <div className="grid gap-5">
        <Field
          label="Full name"
          htmlFor="fullName"
          required
          error={e.fullName?.message}
        >
          <Input id="fullName" autoComplete="name" {...register("fullName")} placeholder="Jane Doe" />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email" htmlFor="email" required error={e.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              {...register("email")}
              placeholder="you@home.com"
            />
          </Field>
          <Field label="Phone" htmlFor="phone" required error={e.phone?.message}>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              {...register("phone")}
              placeholder="(512) 555-0135"
            />
          </Field>
        </div>

        <Field
          label="Street address"
          htmlFor="addressLine1"
          required
          error={e.addressLine1?.message}
        >
          <Input
            id="addressLine1"
            autoComplete="address-line1"
            {...register("addressLine1")}
            placeholder="4205 South Lamar"
          />
        </Field>

        <Field label="Apt / suite" htmlFor="addressLine2">
          <Input
            id="addressLine2"
            autoComplete="address-line2"
            {...register("addressLine2")}
            placeholder="Optional"
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-[2fr_1fr_1fr]">
          <Field label="City" htmlFor="city" required error={e.city?.message}>
            <Input id="city" autoComplete="address-level2" {...register("city")} placeholder="Austin" />
          </Field>
          <Field label="State" htmlFor="state" required error={e.state?.message}>
            <Input
              id="state"
              maxLength={2}
              autoComplete="address-level1"
              autoCapitalize="characters"
              {...register("state")}
              placeholder="TX"
            />
          </Field>
          <Field label="ZIP" htmlFor="postalCode" required error={e.postalCode?.message}>
            <Input
              id="postalCode"
              autoComplete="postal-code"
              inputMode="numeric"
              {...register("postalCode")}
              placeholder="78704"
            />
          </Field>
        </div>
      </div>

      <Turnstile />

      {serverError ? (
        <p
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </p>
      ) : null}

      <div className="flex flex-col gap-4 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-muted">
          Saved automatically · we reply within 24 hours
        </p>
        <Button
          type="submit"
          loading={submitting}
          variant="terracotta"
          size="lg"
          className="w-full sm:w-auto"
        >
          {submitting ? "Sending…" : `Request ${petName}'s pack`}
          {submitting ? null : <ArrowRight className="h-4 w-4" />}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  required,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={htmlFor} required={required}>
        {label}
      </Label>
      {children}
      <FieldError>{error}</FieldError>
    </div>
  );
}
