"use client";

import * as React from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, CircleDashed, Loader2 } from "lucide-react";
import {
  applicationSchema,
  APPLICATION_DEFAULTS,
  FORM_STEPS,
  HOUSING_OPTIONS,
  type ApplicationValues,
} from "@/lib/application-schema";
import { submitApplication, type SubmitResult } from "@/app/apply/[slug]/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label, FieldError } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Honeypot } from "@/components/security/honeypot";
import { Turnstile } from "@/components/security/turnstile";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "@/lib/security-fields";
import { cn } from "@/lib/utils";

type Form = UseFormReturn<ApplicationValues>;

export function ApplyForm({
  petSlug,
  petName,
}: {
  petSlug: string;
  petName: string;
}) {
  const storageKey = `pawhaven:apply:${petSlug}`;
  const [stepIndex, setStepIndex] = React.useState(0);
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

  const totalSteps = FORM_STEPS.length;
  const step = FORM_STEPS[stepIndex];
  const isLastStep = stepIndex === totalSteps - 1;

  const goNext = async () => {
    const valid = await form.trigger(step.fields);
    if (!valid) return;
    setStepIndex((i) => Math.min(i + 1, totalSteps - 1));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goPrev = () => {
    setStepIndex((i) => Math.max(i - 1, 0));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
    <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-10">
      <Honeypot />
      <Stepper current={stepIndex} />

      <div>
        <h2 className="font-display text-3xl tracking-tight md:text-4xl">
          {step.title}
        </h2>
        <p className="mt-2 text-ink-muted">{step.blurb}</p>
      </div>

      <div className="grid gap-5">
        {stepIndex === 0 ? <StepAboutYou form={form} /> : null}
        {stepIndex === 1 ? <StepHome form={form} /> : null}
        {stepIndex === 2 ? <StepHousehold form={form} /> : null}
        {stepIndex === 3 ? <StepHistory form={form} /> : null}
        {stepIndex === 4 ? <StepWhy form={form} petName={petName} /> : null}
      </div>

      {isLastStep ? <Turnstile /> : null}

      {serverError ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {serverError}
        </p>
      ) : null}

      <div className="flex flex-col-reverse items-stretch gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="ghost"
          onClick={goPrev}
          disabled={stepIndex === 0 || submitting}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <p className="text-xs text-ink-muted">
          Saved automatically · step {stepIndex + 1} of {totalSteps}
        </p>

        {isLastStep ? (
          <Button type="submit" loading={submitting} variant="terracotta" size="lg">
            {submitting ? "Submitting…" : "Submit application"}
          </Button>
        ) : (
          <Button type="button" onClick={goNext} disabled={submitting}>
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </form>
  );
}

function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-2">
      {FORM_STEPS.map((s, i) => {
        const state =
          i < current ? "done" : i === current ? "active" : "todo";
        return (
          <li
            key={s.id}
            aria-current={state === "active" ? "step" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs",
              state === "done"
                ? "border-sage-dark/30 bg-sage/20 text-sage-dark"
                : state === "active"
                  ? "border-ink bg-ink text-cream-50"
                  : "border-ink/10 bg-cream-50 text-ink-muted",
            )}
          >
            {state === "done" ? (
              <Check className="h-3.5 w-3.5" />
            ) : state === "active" ? (
              <Loader2 className="h-3.5 w-3.5" />
            ) : (
              <CircleDashed className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{s.title}</span>
            <span className="sm:hidden">{i + 1}</span>
          </li>
        );
      })}
    </ol>
  );
}

// ─── Steps ─────────────────────────────────────────────────────────────────

function StepAboutYou({ form }: { form: Form }) {
  const { register, formState } = form;
  const e = formState.errors;
  return (
    <>
      <Field label="Full name" htmlFor="fullName" required error={e.fullName?.message}>
        <Input id="fullName" {...register("fullName")} placeholder="Jane Doe" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email" htmlFor="email" required error={e.email?.message}>
          <Input
            id="email"
            type="email"
            {...register("email")}
            placeholder="you@home.com"
          />
        </Field>
        <Field label="Phone" htmlFor="phone" required error={e.phone?.message}>
          <Input
            id="phone"
            type="tel"
            {...register("phone")}
            placeholder="(512) 555-0135"
          />
        </Field>
      </div>
    </>
  );
}

function StepHome({ form }: { form: Form }) {
  const { register, watch, formState } = form;
  const e = formState.errors;
  const ownsHome = watch("ownsHome");
  const hasFence = watch("hasFence");
  return (
    <>
      <Field label="Address" htmlFor="addressLine1" required error={e.addressLine1?.message}>
        <Input id="addressLine1" {...register("addressLine1")} placeholder="4205 South Lamar" />
      </Field>
      <Field label="Apt / suite" htmlFor="addressLine2">
        <Input id="addressLine2" {...register("addressLine2")} placeholder="Optional" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-[2fr_1fr_1fr]">
        <Field label="City" htmlFor="city" required error={e.city?.message}>
          <Input id="city" {...register("city")} placeholder="Austin" />
        </Field>
        <Field label="State" htmlFor="state" required error={e.state?.message}>
          <Input id="state" maxLength={2} {...register("state")} placeholder="TX" />
        </Field>
        <Field label="ZIP" htmlFor="postalCode" required error={e.postalCode?.message}>
          <Input id="postalCode" {...register("postalCode")} placeholder="78704" />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Housing type" htmlFor="housingType" error={e.housingType?.message}>
          <Select id="housingType" {...register("housingType")}>
            {HOUSING_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
        <CheckboxField
          label="I own this home"
          {...register("ownsHome")}
        />
      </div>

      {!ownsHome ? (
        <div className="grid gap-5 rounded-2xl bg-cream-50 p-5 sm:grid-cols-2">
          <Field label="Landlord name" htmlFor="landlordName">
            <Input id="landlordName" {...register("landlordName")} />
          </Field>
          <Field label="Landlord phone" htmlFor="landlordPhone">
            <Input id="landlordPhone" type="tel" {...register("landlordPhone")} />
          </Field>
        </div>
      ) : null}

      <div className="grid gap-3">
        <CheckboxField label="Has a yard" {...register("hasYard")} />
        <CheckboxField label="Yard is fenced" {...register("hasFence")} />
        {hasFence ? (
          <Field label="Fence height (ft)" htmlFor="fenceHeightFt">
            <Input
              id="fenceHeightFt"
              type="number"
              inputMode="numeric"
              {...register("fenceHeightFt")}
              placeholder="6"
            />
          </Field>
        ) : null}
      </div>
    </>
  );
}

function StepHousehold({ form }: { form: Form }) {
  const { register, watch, formState } = form;
  const e = formState.errors;
  const hasChildren = watch("hasChildren");
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Household size"
          htmlFor="householdSize"
          required
          error={e.householdSize?.message}
        >
          <Input
            id="householdSize"
            type="number"
            inputMode="numeric"
            {...register("householdSize")}
            placeholder="2"
          />
        </Field>
        <Field
          label="Hours a typical day the dog would be alone"
          htmlFor="hoursAlone"
          error={e.hoursAlone?.message}
        >
          <Input
            id="hoursAlone"
            type="number"
            inputMode="numeric"
            min={0}
            max={24}
            {...register("hoursAlone")}
            placeholder="6"
          />
        </Field>
      </div>

      <CheckboxField label="Children at home" {...register("hasChildren")} />
      {hasChildren ? (
        <Field label="Children's ages" htmlFor="childrenAges">
          <Input
            id="childrenAges"
            {...register("childrenAges")}
            placeholder="6 and 9"
          />
        </Field>
      ) : null}

      <Field
        label="Work / daily schedule"
        htmlFor="workSchedule"
        required
        error={e.workSchedule?.message}
      >
        <Textarea
          id="workSchedule"
          rows={3}
          {...register("workSchedule")}
          placeholder="Hybrid — in office Tue/Thu, home the rest. Walks at 7am and 6pm."
        />
      </Field>
    </>
  );
}

function StepHistory({ form }: { form: Form }) {
  const { register } = form;
  return (
    <>
      <Field label="Pets currently in your home" htmlFor="currentPets">
        <Textarea
          id="currentPets"
          rows={3}
          {...register("currentPets")}
          placeholder="Spay-neuter, ages, breed — anything we should know."
        />
      </Field>
      <Field label="Pets you've had in the past" htmlFor="pastPets">
        <Textarea
          id="pastPets"
          rows={3}
          {...register("pastPets")}
          placeholder="What happened to them, and what you learned."
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Veterinarian name" htmlFor="vetName">
          <Input id="vetName" {...register("vetName")} placeholder="Dr. Lee" />
        </Field>
        <Field label="Veterinarian phone" htmlFor="vetPhone">
          <Input
            id="vetPhone"
            type="tel"
            {...register("vetPhone")}
            placeholder="(512) 555-0188"
          />
        </Field>
      </div>
    </>
  );
}

function StepWhy({ form, petName }: { form: Form; petName: string }) {
  const { register, formState, watch } = form;
  const e = formState.errors;
  const value = watch("fitNarrative") ?? "";
  return (
    <>
      <Field
        label={`Why ${petName}?`}
        htmlFor="fitNarrative"
        required
        error={e.fitNarrative?.message}
      >
        <Textarea
          id="fitNarrative"
          rows={6}
          {...register("fitNarrative")}
          placeholder={`What about ${petName} caught your eye, and what would the first month at your home look like?`}
        />
        <p className="mt-1 text-xs text-ink-muted">
          {value.length} characters · 20 minimum
        </p>
      </Field>
    </>
  );
}

// ─── Field primitives ──────────────────────────────────────────────────────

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

const CheckboxField = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { label: string }
>(function CheckboxField({ label, className, ...rest }, ref) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-cream-50 px-4 py-3 text-sm">
      <input
        type="checkbox"
        ref={ref}
        className={cn(
          "h-4 w-4 cursor-pointer rounded border-ink/20 accent-ink",
          className,
        )}
        {...rest}
      />
      <span className="text-ink">{label}</span>
    </label>
  );
});
