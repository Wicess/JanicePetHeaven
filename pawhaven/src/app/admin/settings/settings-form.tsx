"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { saveKennelSettings, type SettingsState } from "./actions";

type Values = Record<
  | "legalName"
  | "usdaLicence"
  | "statePermit"
  | "phone"
  | "streetAddress"
  | "addressLocality"
  | "addressRegion"
  | "postalCode"
  | "instagramUrl"
  | "facebookUrl"
  | "tiktokUrl"
  | "youtubeUrl"
  | "xUrl",
  string
>;

const initial: SettingsState = { status: "idle" };

export function SettingsForm({
  values,
  defaults,
}: {
  values: Values;
  defaults: Values;
}) {
  const [state, action, pending] = useActionState(saveKennelSettings, initial);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};

  const field = (
    name: keyof Values,
    label: string,
    opts: { hint?: string; className?: string; inputMode?: "tel" | "numeric" | "url" } = {},
  ) => (
    <label className={`flex flex-col gap-1.5 ${opts.className ?? ""}`}>
      <span className="text-sm font-medium">{label}</span>
      <Input
        name={name}
        defaultValue={values[name]}
        placeholder={defaults[name] || undefined}
        inputMode={opts.inputMode}
        invalid={!!errors[name]}
        aria-describedby={`${name}-hint`}
      />
      <span
        id={`${name}-hint`}
        className={`text-xs ${errors[name] ? "text-red-600" : "text-ink-muted"}`}
      >
        {errors[name] ?? opts.hint ?? (defaults[name] ? `Empty uses: ${defaults[name]}` : "Not shown anywhere until you enter it.")}
      </span>
    </label>
  );

  return (
    <form action={action} className="grid gap-8">
      <fieldset className="grid gap-5 rounded-3xl border border-ink/10 bg-cream-50 p-5 sm:p-6 md:grid-cols-2">
        <legend className="px-2 font-display text-xl tracking-tight">
          Registration
        </legend>
        {field("legalName", "Legal business name", { className: "md:col-span-2" })}
        {field("usdaLicence", "USDA licence number", {
          hint: "Shown on every puppy page, the footer and the PDF pack.",
        })}
        {field("statePermit", "State kennel permit", {
          hint: 'Written as it should appear, e.g. "NC kennel permit #1234".',
        })}
      </fieldset>

      <fieldset className="grid gap-5 rounded-3xl border border-ink/10 bg-cream-50 p-5 sm:p-6 md:grid-cols-2">
        <legend className="px-2 font-display text-xl tracking-tight">
          Contact &amp; address
        </legend>
        {field("phone", "Phone", { inputMode: "tel", className: "md:col-span-2" })}
        {field("streetAddress", "Street address", { className: "md:col-span-2" })}
        {field("addressLocality", "City")}
        <div className="grid grid-cols-2 gap-4">
          {field("addressRegion", "State")}
          {field("postalCode", "ZIP", { inputMode: "numeric" })}
        </div>
      </fieldset>

      <fieldset className="grid gap-5 rounded-3xl border border-ink/10 bg-cream-50 p-5 sm:p-6 md:grid-cols-2">
        <legend className="px-2 font-display text-xl tracking-tight">
          Social profiles
        </legend>
        <p className="text-sm text-ink-muted md:col-span-2">
          Each icon appears in the footer and on the contact page only once its
          link is saved. Leave a network empty to hide it.
        </p>
        {field("instagramUrl", "Instagram", { inputMode: "url", hint: "e.g. https://instagram.com/yourname" })}
        {field("facebookUrl", "Facebook", { inputMode: "url", hint: "e.g. https://facebook.com/yourpage" })}
        {field("tiktokUrl", "TikTok", { inputMode: "url", hint: "e.g. https://tiktok.com/@yourname" })}
        {field("youtubeUrl", "YouTube", { inputMode: "url", hint: "e.g. https://youtube.com/@yourchannel" })}
        {field("xUrl", "X (Twitter)", { inputMode: "url", hint: "e.g. https://x.com/yourname" })}
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" loading={pending}>
          Save details
        </Button>
        {state.status === "saved" ? (
          <p role="status" className="inline-flex items-center gap-2 text-sm text-sage-dark">
            <CheckCircle2 className="h-4 w-4" /> Saved — the site is updated.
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
