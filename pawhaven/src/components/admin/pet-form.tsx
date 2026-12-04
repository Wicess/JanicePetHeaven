"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import {
  petSchema,
  type PetValues,
  petStatusOptions,
  intakeSourceOptions,
  sizeOptions,
  sexOptions,
  energyOptions,
  compatibilityOptions,
} from "@/lib/pet-schema";
import { createPet, updatePet } from "@/app/admin/pets/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label, FieldError } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type PetInitial = Partial<PetValues> & { id?: string };

const DEFAULTS: PetValues = {
  slug: "",
  name: "",
  status: "INTAKE",
  intakeSource: "STRAY",
  breedPrimary: "",
  breedSecondary: "",
  sex: "UNKNOWN",
  ageMonths: "",
  size: "MEDIUM",
  weightLbs: "",
  color: "",
  bio: "",
  temperamentNotes: "",
  energyLevel: "MEDIUM",
  goodWithKids: "UNKNOWN",
  goodWithDogs: "UNKNOWN",
  goodWithCats: "UNKNOWN",
  isHouseTrained: false,
  hasSpecialNeeds: false,
  specialNeedsNotes: "",
  adoptionFeeCents: 0,
  microchipId: "",
  isSpayedNeutered: false,
  shelterCity: "",
  shelterState: "",
  shelterZip: "",
  holdUntil: "",
};

export function PetForm({
  pet,
  breedOptions = [],
}: {
  pet?: PetInitial;
  /** Breed program names, suggested so a typo cannot drop a puppy out of its breed. */
  breedOptions?: string[];
}) {
  const router = useRouter();
  const isEdit = Boolean(pet?.id);

  const form = useForm<PetValues>({
    resolver: zodResolver(petSchema),
    defaultValues: { ...DEFAULTS, ...(pet ?? {}) },
    mode: "onTouched",
  });

  const [serverError, setServerError] = React.useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = React.useState<
    Record<string, string>
  >({});
  const [pending, startTransition] = React.useTransition();
  const [savedFlash, setSavedFlash] = React.useState(false);

  const { register, handleSubmit, watch, formState } = form;
  const e = formState.errors;

  const slug = watch("slug");
  const hasSpecialNeeds = watch("hasSpecialNeeds");

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    setServerFieldErrors({});
    startTransition(async () => {
      const result = isEdit
        ? await updatePet(pet!.id!, values)
        : await createPet(values);
      if (result && !result.ok) {
        setServerError(result.error);
        setServerFieldErrors(result.fieldErrors ?? {});
        return;
      }
      if (isEdit) {
        setSavedFlash(true);
        window.setTimeout(() => setSavedFlash(false), 1800);
        router.refresh();
      }
    });
  });

  const merged = (key: keyof PetValues, ownMessage?: string) =>
    serverFieldErrors[key as string] ?? ownMessage;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-10">
      <Section title="Identity" subtitle="The basics, for your records and the URL.">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Name" htmlFor="name" required error={merged("name", e.name?.message)}>
            <Input id="name" {...register("name")} />
          </Field>
          <Field
            label="Slug"
            htmlFor="slug"
            required
            error={merged("slug", e.slug?.message)}
            hint={`URL: /adopt/${slug || "your-slug"}`}
          >
            <Input id="slug" {...register("slug")} />
          </Field>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Status" htmlFor="status" error={e.status?.message}>
            <Select id="status" {...register("status")}>
              {petStatusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Intake source"
            htmlFor="intakeSource"
            error={e.intakeSource?.message}
          >
            <Select id="intakeSource" {...register("intakeSource")}>
              {intakeSourceOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Hold until"
            htmlFor="holdUntil"
            hint="Optional stray-hold or medical-hold release date"
          >
            <Input
              id="holdUntil"
              type="date"
              {...register("holdUntil")}
            />
          </Field>
        </div>
      </Section>

      <Section title="Description">
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Primary breed" htmlFor="breedPrimary">
            <Input id="breedPrimary" list="breed-options" autoComplete="off" {...register("breedPrimary")} />
            <datalist id="breed-options">
              {breedOptions.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </Field>
          <Field label="Secondary / mix" htmlFor="breedSecondary">
            <Input id="breedSecondary" {...register("breedSecondary")} />
          </Field>
          <Field
            label="Color"
            htmlFor="color"
            hint={"Parts separated by \" · \". E.g. \"Mini · Longhaired · Red\", \"Standard · Smooth · Black and tan dapple\", \"Toy Poodle · Silver\", \"Fluffy coat · Lilac\"."}
          >
            <Input id="color" {...register("color")} />
          </Field>
        </div>
        <div className="grid gap-5 md:grid-cols-4">
          <Field label="Sex" htmlFor="sex">
            <Select id="sex" {...register("sex")}>
              {sexOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Age (months)"
            htmlFor="ageMonths"
            error={e.ageMonths?.message}
          >
            <Input
              id="ageMonths"
              type="number"
              inputMode="numeric"
              {...register("ageMonths")}
            />
          </Field>
          <Field label="Size" htmlFor="size">
            <Select id="size" {...register("size")}>
              {sizeOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Weight (lbs)" htmlFor="weightLbs">
            <Input
              id="weightLbs"
              type="number"
              step="0.1"
              {...register("weightLbs")}
            />
          </Field>
        </div>
        <Field label="Public bio" htmlFor="bio" hint="Shown on the pet profile">
          <Textarea id="bio" rows={4} {...register("bio")} />
        </Field>
        <Field label="Temperament notes" htmlFor="temperamentNotes">
          <Textarea
            id="temperamentNotes"
            rows={3}
            {...register("temperamentNotes")}
          />
        </Field>
      </Section>

      <Section title="Compatibility & energy">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <Field label="Energy" htmlFor="energyLevel">
            <Select id="energyLevel" {...register("energyLevel")}>
              {energyOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Good with kids" htmlFor="goodWithKids">
            <Select id="goodWithKids" {...register("goodWithKids")}>
              {compatibilityOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Good with dogs" htmlFor="goodWithDogs">
            <Select id="goodWithDogs" {...register("goodWithDogs")}>
              {compatibilityOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Good with cats" htmlFor="goodWithCats">
            <Select id="goodWithCats" {...register("goodWithCats")}>
              {compatibilityOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid gap-3">
          <CheckboxField
            label="House-trained"
            {...register("isHouseTrained")}
          />
          <CheckboxField
            label="Spayed / neutered"
            {...register("isSpayedNeutered")}
          />
          <CheckboxField
            label="Has special needs"
            {...register("hasSpecialNeeds")}
          />
          {hasSpecialNeeds ? (
            <Field
              label="Special needs notes"
              htmlFor="specialNeedsNotes"
            >
              <Textarea
                id="specialNeedsNotes"
                rows={3}
                {...register("specialNeedsNotes")}
              />
            </Field>
          ) : null}
        </div>
      </Section>

      <Section title="Operations">
        <div className="grid gap-5 md:grid-cols-3">
          {/* Typed in dollars, stored in cents. Prices are public now, and
              "2500" meaning $25 was an easy way to list a puppy for $25. */}
          <Field
            label="Price (USD)"
            htmlFor="priceDollars"
            hint="Shown on the puppy page, e.g. 2500 = $2,500"
            error={merged("adoptionFeeCents", e.adoptionFeeCents?.message)}
          >
            <Input
              id="priceDollars"
              type="number"
              inputMode="decimal"
              min={0}
              step="1"
              defaultValue={
                form.getValues("adoptionFeeCents")
                  ? Number(form.getValues("adoptionFeeCents")) / 100
                  : ""
              }
              onChange={(ev) => {
                const dollars = Number.parseFloat(ev.target.value);
                form.setValue(
                  "adoptionFeeCents",
                  Number.isFinite(dollars) ? Math.round(dollars * 100) : 0,
                  { shouldDirty: true, shouldValidate: true },
                );
              }}
            />
            <input type="hidden" {...register("adoptionFeeCents")} />
          </Field>
          <Field label="Microchip ID" htmlFor="microchipId">
            <Input id="microchipId" {...register("microchipId")} />
          </Field>
          <Field label="City" htmlFor="shelterCity">
            <Input id="shelterCity" {...register("shelterCity")} />
          </Field>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="State" htmlFor="shelterState">
            <Input
              id="shelterState"
              maxLength={2}
              {...register("shelterState")}
            />
          </Field>
          <Field label="ZIP" htmlFor="shelterZip">
            <Input id="shelterZip" {...register("shelterZip")} />
          </Field>
        </div>
      </Section>

      {serverError ? (
        <p
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {serverError}
        </p>
      ) : null}

      <div className="sticky bottom-4 flex items-center justify-between gap-3 rounded-full border border-ink/10 bg-cream-50 px-5 py-3 shadow-lg">
        <span className="text-xs text-ink-muted">
          {isEdit
            ? savedFlash
              ? "Saved ✓"
              : "Changes are kept until you save."
            : "Drafts are not autosaved on intake."}
        </span>
        <Button type="submit" loading={pending}>
          <Save className="h-4 w-4" />
          {isEdit ? "Save changes" : "Add puppy"}
        </Button>
      </div>
    </form>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-ink/10 bg-cream-50 p-6 md:p-8">
      <div className="border-b border-ink/10 pb-5">
        <h2 className="font-display text-2xl tracking-tight">{title}</h2>
        {subtitle ? (
          <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
        ) : null}
      </div>
      <div className="mt-6 flex flex-col gap-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={htmlFor} required={required}>
        {label}
      </Label>
      {children}
      {hint && !error ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
      <FieldError>{error}</FieldError>
    </div>
  );
}

const CheckboxField = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { label: string }
>(function CheckboxField({ label, ...rest }, ref) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-cream-100/50 px-4 py-3 text-sm">
      <input
        type="checkbox"
        ref={ref}
        className="h-4 w-4 cursor-pointer rounded border-ink/20 accent-ink"
        {...rest}
      />
      <span className="text-ink">{label}</span>
    </label>
  );
});
