"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2 } from "lucide-react";
import {
  applicationSchema,
  APPLICATION_DEFAULTS,
  type ApplicationValues,
} from "@/lib/application-schema";
import { submitApplication, type SubmitResult } from "@/app/apply/[slug]/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label, FieldError } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "@/lib/security-fields";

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

  // Restore from localStorage
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) form.reset({ ...APPLICATION_DEFAULTS, ...JSON.parse(raw) });
    } catch {
      // ignore
    }
  }, [form, storageKey]);

  // Autosave on every change
  React.useEffect(() => {
    const sub = form.watch((values) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(values));
      } catch {
        // ignore
      }
    });
    return () => sub.unsubscribe();
  }, [form, storageKey]);

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const formEl = document.querySelector<HTMLFormElement>("#apply-form");
      const honeypot =
        (formEl?.elements.namedItem(HONEYPOT_FIELD) as HTMLInputElement | null)
          ?.value ?? "";
      const turnstileToken =
        (
          formEl?.elements.namedItem(
            TURNSTILE_FIELD,
          ) as HTMLInputElement | null
        )?.value ?? null;

      const result: SubmitResult = await submitApplication(petSlug, values, {
        honeypot,
        turnstileToken,
      });
      if (!result.ok) {
        setServerError(result.error);
      } else {
        try {
          window.localStorage.removeItem(storageKey);
        } catch {
          // ignore
        }
      }
    });
  });

  const errors = form.formState.errors;

  return (
    <form id="apply-form" onSubmit={onSubmit} className="grid gap-6">
      <Honeypot />

      <div className="grid gap-2">
        <Label htmlFor="fullName" required>
          Full name
        </Label>
        <Input
          id="fullName"
          autoComplete="name"
          placeholder="Jane Doe"
          {...form.register("fullName")}
          invalid={!!errors.fullName}
        />
        <FieldError>{errors.fullName?.message}</FieldError>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="email" required>
            Email
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@home.com"
            {...form.register("email")}
            invalid={!!errors.email}
          />
          <FieldError>{errors.email?.message}</FieldError>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="phone" required>
            Phone
          </Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="(512) 555-0135"
            {...form.register("phone")}
            invalid={!!errors.phone}
          />
          <FieldError>{errors.phone?.message}</FieldError>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_120px]">
        <div className="grid gap-2">
          <Label htmlFor="city" required>
            City
          </Label>
          <Input
            id="city"
            autoComplete="address-level2"
            placeholder="Austin"
            {...form.register("city")}
            invalid={!!errors.city}
          />
          <FieldError>{errors.city?.message}</FieldError>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="state" required>
            State
          </Label>
          <Input
            id="state"
            autoComplete="address-level1"
            placeholder="TX"
            maxLength={2}
            {...form.register("state")}
            invalid={!!errors.state}
            className="uppercase"
          />
          <FieldError>{errors.state?.message}</FieldError>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="interest" required>
          Why are you interested in {petName}?
        </Label>
        <Textarea
          id="interest"
          rows={6}
          placeholder={`Tell us about your home, your schedule, and why ${petName} feels like the right fit.`}
          {...form.register("interest")}
          invalid={!!errors.interest}
        />
        <FieldError>{errors.interest?.message}</FieldError>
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

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6">
        <p className="text-xs text-ink-muted">
          Saved automatically as you type.
        </p>
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting…
            </>
          ) : (
            <>
              Submit application
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
