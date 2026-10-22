"use client";

import * as React from "react";
import { useActionState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { slugify } from "@/lib/utils";
import { saveBreed, type BreedFormState } from "@/app/admin/breeds/actions";

export interface BreedFormValues {
  breed: string;
  slug: string;
  label: string;
  tagline: string;
  size: string;
  energyLevel: string;
  goodWithKids: string;
  goodWithDogs: string;
  goodWithCats: string;
  priceMin: string;
  priceMax: string;
  parentHealthTests: string;
  realityCheck: { title: string; body: string }[];
  origin: string;
  height: string;
  weight: string;
  lifespan: string;
  coat: string;
  temperament: string;
  published: boolean;
  sortOrder: number;
}

export const EMPTY_BREED: BreedFormValues = {
  breed: "",
  slug: "",
  label: "",
  tagline: "",
  size: "SMALL",
  energyLevel: "MEDIUM",
  goodWithKids: "UNKNOWN",
  goodWithDogs: "UNKNOWN",
  goodWithCats: "UNKNOWN",
  priceMin: "",
  priceMax: "",
  parentHealthTests: "",
  realityCheck: [{ title: "", body: "" }],
  origin: "",
  height: "",
  weight: "",
  lifespan: "",
  coat: "",
  temperament: "",
  published: true,
  sortOrder: 0,
};

const COMPAT = [
  ["YES", "Yes"],
  ["WITH_TRAINING", "With training"],
  ["NO", "No"],
  ["UNKNOWN", "Not stated"],
] as const;

const initial: BreedFormState = { status: "idle" };

export function BreedForm({
  id,
  values,
  puppyCount,
}: {
  id: string | null;
  values: BreedFormValues;
  /** Puppies currently listed under this breed — shown when renaming. */
  puppyCount?: number;
}) {
  const [state, action, pending] = useActionState(saveBreed.bind(null, id), initial);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};

  const [breed, setBreed] = React.useState(values.breed);
  const [slug, setSlug] = React.useState(values.slug);
  const [slugTouched, setSlugTouched] = React.useState(Boolean(id));
  const [checks, setChecks] = React.useState(values.realityCheck.length ? values.realityCheck : [{ title: "", body: "" }]);

  const shownSlug = slugTouched ? slug : slugify(breed);

  const field = (
    name: keyof BreedFormValues,
    label: string,
    input: React.ReactNode,
    opts: { hint?: string; className?: string } = {},
  ) => (
    <label className={`flex flex-col gap-1.5 ${opts.className ?? ""}`}>
      <span className="text-sm font-medium">{label}</span>
      {input}
      {errors[name] || opts.hint ? (
        <span className={`text-xs ${errors[name] ? "text-red-600" : "text-ink-muted"}`}>
          {errors[name] ?? opts.hint}
        </span>
      ) : null}
    </label>
  );

  const updateCheck = (i: number, key: "title" | "body", v: string) =>
    setChecks((c) => c.map((row, n) => (n === i ? { ...row, [key]: v } : row)));
  const moveCheck = (i: number, d: -1 | 1) =>
    setChecks((c) => {
      const j = i + d;
      if (j < 0 || j >= c.length) return c;
      const next = [...c];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <form action={action} className="grid gap-8">
      <input type="hidden" name="slug" value={shownSlug} />
      <input type="hidden" name="realityCheck" value={JSON.stringify(checks)} />

      <fieldset className="grid gap-5 rounded-3xl border border-ink/10 bg-cream-50 p-5 sm:p-6 md:grid-cols-2">
        <legend className="px-2 font-display text-xl tracking-tight">The breed</legend>
        {field(
          "breed",
          "Breed name",
          <Input name="breed" value={breed} onChange={(e) => setBreed(e.target.value)} invalid={!!errors.breed} required />,
          {
            hint:
              id && puppyCount
                ? `Must match the breed on each puppy. Renaming moves all ${puppyCount} puppies to the new name.`
                : "Must match the “Primary breed” you type on each puppy, e.g. Cavapoo.",
          },
        )}
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Web address</span>
          <div className="flex items-center rounded-2xl border border-ink/10 bg-cream-50 pl-4 text-sm text-ink-muted focus-within:border-ink/40">
            /breeds/
            <input
              value={shownSlug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              className="h-12 flex-1 bg-transparent pr-4 text-ink focus:outline-none"
              aria-invalid={!!errors.slug || undefined}
            />
          </div>
          <span className={`text-xs ${errors.slug ? "text-red-600" : "text-ink-muted"}`}>
            {errors.slug ?? (id ? "Changing this breaks links people already have — avoid it once live." : "Filled in from the name.")}
          </span>
        </label>
        {field("tagline", "One-line description", <Input name="tagline" defaultValue={values.tagline} invalid={!!errors.tagline} required />, {
          className: "md:col-span-2",
          hint: "Shown under the breed name on /breeds and in the menu.",
        })}
        {field("label", "Short label (optional)", <Input name="label" defaultValue={values.label} placeholder={breed || "Same as the name"} />, {
          hint: "Used on filter chips if the name is long.",
        })}
        {field(
          "sortOrder",
          "Order on the site",
          <Input name="sortOrder" type="number" min={0} defaultValue={values.sortOrder} />,
          { hint: "Lower numbers show first. You can also reorder from the list." },
        )}
      </fieldset>

      <fieldset className="grid gap-5 rounded-3xl border border-ink/10 bg-cream-50 p-5 sm:p-6 md:grid-cols-3">
        <legend className="px-2 font-display text-xl tracking-tight">Traits &amp; price</legend>
        {field(
          "size",
          "Size",
          <Select name="size" defaultValue={values.size}>
            <option value="TOY">Toy</option>
            <option value="SMALL">Small</option>
            <option value="MEDIUM">Medium</option>
            <option value="LARGE">Large</option>
            <option value="GIANT">Giant</option>
          </Select>,
        )}
        {field(
          "energyLevel",
          "Energy",
          <Select name="energyLevel" defaultValue={values.energyLevel}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="VERY_HIGH">Very high</option>
          </Select>,
        )}
        <div className="hidden md:block" />
        {(["goodWithKids", "goodWithDogs", "goodWithCats"] as const).map((k) =>
          field(
            k,
            k === "goodWithKids" ? "Good with children" : k === "goodWithDogs" ? "Good with dogs" : "Good with cats",
            <Select name={k} defaultValue={values[k]}>
              {COMPAT.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>,
          ),
        )}
        {field("priceMin", "Lowest price ($)", <Input name="priceMin" inputMode="decimal" defaultValue={values.priceMin} invalid={!!errors.priceMin} required />)}
        {field("priceMax", "Highest price ($)", <Input name="priceMax" inputMode="decimal" defaultValue={values.priceMax} invalid={!!errors.priceMax} required />, {
          hint: "Shown as the typical range on /breeds.",
        })}
      </fieldset>

      <fieldset className="grid gap-5 rounded-3xl border border-ink/10 bg-cream-50 p-5 sm:p-6 md:grid-cols-2">
        <legend className="px-2 font-display text-xl tracking-tight">Breed profile</legend>
        <p className="text-sm text-ink-muted md:col-span-2">
          The at-a-glance facts on /breeds. Use published sources (the AKC breed standard, a breed club, a veterinary study) — these are read as fact.
        </p>
        {field("height", "Height", <Input name="height" defaultValue={values.height} placeholder="e.g. 11–13 in" />)}
        {field("weight", "Weight", <Input name="weight" defaultValue={values.weight} placeholder="e.g. Under 28 lb" />)}
        {field("lifespan", "Lifespan", <Input name="lifespan" defaultValue={values.lifespan} placeholder="e.g. 10–12 years" />)}
        {field("temperament", "Temperament", <Input name="temperament" defaultValue={values.temperament} placeholder="Playful, Alert, Adaptable" />, {
          hint: "Comma-separated; shown as tags.",
        })}
        {field("coat", "Coat", <Input name="coat" defaultValue={values.coat} />, { className: "md:col-span-2" })}
        {field("origin", "Origin", <Input name="origin" defaultValue={values.origin} />, { className: "md:col-span-2" })}
      </fieldset>

      <fieldset className="grid gap-5 rounded-3xl border border-ink/10 bg-cream-50 p-5 sm:p-6">
        <legend className="px-2 font-display text-xl tracking-tight">Health &amp; honesty</legend>
        {field(
          "parentHealthTests",
          "Tests every parent passes",
          <Textarea name="parentHealthTests" rows={5} defaultValue={values.parentHealthTests} invalid={!!errors.parentHealthTests} />,
          { hint: "One test per line, e.g. OFA cardiac (echocardiogram)." },
        )}

        <div className="grid gap-3">
          <div>
            <p className="text-sm font-medium">Before you buy</p>
            <p className="text-xs text-ink-muted">
              The candid list buyers see on the breed guide and every puppy page. Keep it honest — it is why people trust the rest.
            </p>
          </div>
          <ol className="grid gap-3">
            {checks.map((row, i) => (
              <li key={i} className="grid gap-2 rounded-2xl border border-ink/10 bg-cream-100/60 p-3 sm:grid-cols-[1fr_auto]">
                <div className="grid gap-2">
                  <Input value={row.title} onChange={(e) => updateCheck(i, "title", e.target.value)} placeholder="Short heading, e.g. Grooming" aria-label={`Point ${i + 1} heading`} />
                  <Textarea value={row.body} onChange={(e) => updateCheck(i, "body", e.target.value)} rows={2} placeholder="What a buyer must know" aria-label={`Point ${i + 1} text`} />
                </div>
                <div className="flex gap-1 sm:flex-col">
                  <Button type="button" variant="ghost" size="sm" onClick={() => moveCheck(i, -1)} aria-label="Move up" disabled={i === 0}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => moveCheck(i, 1)} aria-label="Move down" disabled={i === checks.length - 1}>
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setChecks((c) => c.filter((_, n) => n !== i))} aria-label="Remove">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ol>
          <div>
            <Button type="button" variant="outline" size="sm" onClick={() => setChecks((c) => [...c, { title: "", body: "" }])}>
              <Plus className="h-4 w-4" /> Add a point
            </Button>
          </div>
        </div>
      </fieldset>

      <label className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-cream-50 p-4 text-sm">
        <input type="checkbox" name="published" defaultChecked={values.published} className="h-4 w-4 accent-ink" />
        <span>
          <span className="font-medium">Show on the site</span>
          <span className="block text-xs text-ink-muted">Untick to hide the breed everywhere without losing what you wrote.</span>
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" loading={pending}>
          {id ? "Save changes" : "Add breed"}
        </Button>
        {state.status === "error" ? (
          <p role="alert" className="text-sm text-red-600">
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
