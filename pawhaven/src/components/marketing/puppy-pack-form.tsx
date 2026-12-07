"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  Loader2,
  Mail,
  ShieldCheck,
} from "lucide-react";
import {
  requestPuppyPack,
  type PuppyPackState,
} from "@/app/actions/puppy-pack";
import {
  CONTACT_METHODS,
  DELIVERY_CHOICES,
  HOME_TYPES,
  HOURS_ALONE_BANDS,
  PAYMENT_METHODS,
  TIMELINES,
} from "@/lib/puppy-pack-schema";
import { Button } from "@/components/ui/button";
import { cn, formatCurrency } from "@/lib/utils";
import { DEPOSIT_PERCENT, DEPOSIT_REFUND_DAYS, depositFor } from "@/lib/pricing";
import { Turnstile } from "@/components/security/turnstile";

interface PuppyPackFormProps {
  petSlug: string;
  petName: string;
  breed: string;
  /** The puppy's price in cents; 0 hides the payment choice amounts. */
  priceCents: number;
  /** Breed-specific downsides, shown inline above the acknowledgement. */
  realityCheck?: { title: string; body: string }[];
  /** States we deliver to, passed from the server so the list stays out of the bundle. */
  states: { abbr: string; name: string }[];
}

type Delivery = (typeof DELIVERY_CHOICES)[number]["value"];

const initialState: PuppyPackState = { status: "idle" };

/**
 * A segmented choice rather than a number spinner: a spinner invites people to
 * type a flattering round number, while a small set of honest bands is quicker
 * to answer and harder to game. Sourced from the schema so the PDF can echo
 * back the same wording the buyer saw.
 */
const HOURS_ALONE = HOURS_ALONE_BANDS.map((b) => ({
  value: String(b.value),
  label: b.label,
}));

export function PuppyPackForm({
  petSlug,
  petName,
  breed,
  priceCents,
  realityCheck = [],
  states,
}: PuppyPackFormProps) {
  const [plan, setPlan] = React.useState<"DEPOSIT" | "FULL">("DEPOSIT");
  const [delivery, setDelivery] = React.useState<Delivery>("PICKUP");
  const [payMethod, setPayMethod] = React.useState<string>("");
  const down = depositFor(priceCents);
  const [state, formAction] = React.useActionState(
    requestPuppyPack,
    initialState,
  );
  const [hasOtherPets, setHasOtherPets] = React.useState(false);
  const [hasChildren, setHasChildren] = React.useState(false);
  const errorRef = React.useRef<HTMLDivElement>(null);

  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const errorCount = Object.keys(errors).length;

  // Send focus to the summary when a submission bounces, so a keyboard or
  // screen-reader user is not left guessing why nothing happened.
  React.useEffect(() => {
    if (state.status === "error") errorRef.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return <SuccessPanel petName={petName} state={state} />;
  }

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="petSlug" value={petSlug} />
      {/* Honeypot — hidden from humans and assistive tech alike. */}
      <div aria-hidden className="hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === "error" ? (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-terracotta bg-terracotta/10 px-5 py-4 outline-none"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-terracotta-dark" />
          <div className="text-sm">
            <p className="font-semibold text-terracotta-dark">
              {errorCount > 0
                ? `${errorCount} ${errorCount === 1 ? "answer needs" : "answers need"} a look`
                : "That didn't send"}
            </p>
            <p className="mt-1 text-ink-soft">
              {errorCount > 0
                ? "The fields below are marked. Nothing you typed has been lost."
                : state.message}
            </p>
          </div>
        </div>
      ) : null}

      <Section
        step={1}
        title="About you"
        blurb="So we know who we're talking to, and where the pack should go."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="fullName" label="Full name" error={errors.fullName} required>
            <input
              id="fullName"
              name="fullName"
              required
              autoComplete="name"
              className={inputClass(errors.fullName)}
              placeholder="Alex Moreno"
            />
          </Field>

          <Field id="email" label="Email" error={errors.email} required>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className={inputClass(errors.email)}
              placeholder="you@example.com"
            />
          </Field>

          <Field
            id="phone"
            label="Phone"
            hint="We call before we place a puppy — always."
            error={errors.phone}
            required
          >
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              className={inputClass(errors.phone)}
              placeholder="(704) 555-0123"
            />
          </Field>

          <Field
            id="preferredContact"
            label="Best way to reach you"
            error={errors.preferredContact}
            required
          >
            <SelectShell>
              <select
                id="preferredContact"
                name="preferredContact"
                required
                defaultValue="CALL"
                className={cn(inputClass(errors.preferredContact), "appearance-none pr-11")}
              >
                {CONTACT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </SelectShell>
          </Field>
        </div>
      </Section>

      <Section
        step={2}
        title="Your address"
        blurb="Goes on your invoice and sales contract, and tells us the delivery route."
      >
        <div className="grid gap-5 sm:grid-cols-6">
          <div className="sm:col-span-4">
            <Field id="addressLine1" label="Street address" error={errors.addressLine1} required>
              <input
                id="addressLine1"
                name="addressLine1"
                required
                autoComplete="address-line1"
                className={inputClass(errors.addressLine1)}
                placeholder="1420 Maple Avenue"
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field id="addressLine2" label="Apt, suite" error={errors.addressLine2}>
              <input
                id="addressLine2"
                name="addressLine2"
                autoComplete="address-line2"
                className={inputClass(errors.addressLine2)}
                placeholder="Apt 4B"
              />
            </Field>
          </div>
          <div className="sm:col-span-3">
            <Field id="city" label="City" error={errors.city} required>
              <input
                id="city"
                name="city"
                required
                autoComplete="address-level2"
                className={inputClass(errors.city)}
                placeholder="Charlotte"
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field id="state" label="State" error={errors.state} required>
              <SelectShell>
                <select
                  id="state"
                  name="state"
                  required
                  defaultValue=""
                  autoComplete="address-level1"
                  className={cn(inputClass(errors.state), "appearance-none pr-11")}
                >
                  <option value="" disabled>
                    Choose
                  </option>
                  {states.map((s) => (
                    <option key={s.abbr} value={s.abbr}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </SelectShell>
            </Field>
          </div>
          <div className="sm:col-span-1">
            <Field id="postalCode" label="ZIP" error={errors.postalCode} required>
              <input
                id="postalCode"
                name="postalCode"
                required
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={10}
                className={inputClass(errors.postalCode)}
                placeholder="28173"
              />
            </Field>
          </div>
        </div>
      </Section>

      <Section
        step={3}
        title="Your home"
        blurb="The part that actually decides whether a puppy thrives with you."
      >
        <div className="flex flex-col gap-6">
          <Field id="homeType" label="Where you live" error={errors.homeType} required>
            <SelectShell>
              <select
                id="homeType"
                name="homeType"
                required
                defaultValue="HOUSE"
                className={cn(inputClass(errors.homeType), "appearance-none pr-11")}
              >
                {HOME_TYPES.map((h) => (
                  <option key={h.value} value={h.value}>
                    {h.label}
                  </option>
                ))}
              </select>
            </SelectShell>
          </Field>

          <Segmented
            name="hoursAlone"
            legend="Hours alone on a typical day"
            hint="Be honest. This is the question that matters most — not the one we judge hardest."
            options={HOURS_ALONE}
            defaultValue="4"
            error={errors.hoursAlone}
          />

          <fieldset>
            <legend className="text-sm font-medium text-ink">
              Who else is at home?
            </legend>
            <p className="mt-0.5 text-xs text-ink-muted">
              Tick any that apply. None of these rule you out.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <CheckCard
                name="ownedBreedBefore"
                label={`I've owned a ${breed} before`}
              />
              <CheckCard
                name="hasOtherPets"
                label="I have other pets"
                checked={hasOtherPets}
                onChange={setHasOtherPets}
              />
              <CheckCard
                name="hasChildren"
                label="I have children at home"
                checked={hasChildren}
                onChange={setHasChildren}
              />
            </div>
          </fieldset>

          {hasOtherPets || hasChildren ? (
            <div className="grid gap-5 rounded-2xl bg-cream-100 p-5 sm:grid-cols-2">
              {hasOtherPets ? (
                <Field
                  id="otherPetsDetail"
                  label="Tell us about your other pets"
                  error={errors.otherPetsDetail}
                >
                  <input
                    id="otherPetsDetail"
                    name="otherPetsDetail"
                    className={inputClass(errors.otherPetsDetail)}
                    placeholder="Two cats, one 6-year-old spaniel"
                  />
                </Field>
              ) : null}
              {hasChildren ? (
                <Field
                  id="childrenAges"
                  label="Children's ages"
                  error={errors.childrenAges}
                >
                  <input
                    id="childrenAges"
                    name="childrenAges"
                    className={inputClass(errors.childrenAges)}
                    placeholder="4 and 9"
                  />
                </Field>
              ) : null}
            </div>
          ) : null}
        </div>
      </Section>

      <Section
        step={4}
        title="Your timing"
        blurb="Still researching is a perfectly good answer — it changes what we send."
      >
        <div className="flex flex-col gap-6">
          <Field
            id="timeline"
            label="When would you want to bring a puppy home?"
            error={errors.timeline}
            required
          >
            <SelectShell>
              <select
                id="timeline"
                name="timeline"
                required
                defaultValue="1_3_MONTHS"
                className={cn(inputClass(errors.timeline), "appearance-none pr-11")}
              >
                {TIMELINES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </SelectShell>
          </Field>

          <Field
            id="message"
            label="Anything you'd like us to know"
            hint="Optional — but the thing you're unsure about is the most useful thing you can tell us."
            error={errors.message}
          >
            <textarea
              id="message"
              name="message"
              rows={4}
              className={cn(inputClass(errors.message), "resize-y")}
              placeholder={`Why ${petName}? What does your week look like? What are you unsure about?`}
            />
          </Field>
        </div>
      </Section>

      <Section
        step={5}
        title="Delivery and payment"
        blurb="Choose now so your invoice shows the right amounts. Nothing is charged today: we send payment details after your video call."
      >
        <fieldset className="mb-8">
          <legend className="text-sm font-medium text-ink">
            How {petName} gets to you
            <span className="text-terracotta" aria-hidden>
              {" "}
              *
            </span>
          </legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {DELIVERY_CHOICES.map((d) => {
              const on = delivery === d.value;
              return (
                <label
                  key={d.value}
                  className={cn(
                    "flex cursor-pointer flex-col gap-1 rounded-2xl border-2 p-4 transition-colors",
                    "focus-within:ring-2 focus-within:ring-ink focus-within:ring-offset-2 focus-within:ring-offset-cream-50",
                    on ? "border-ink bg-cream-50" : "border-ink/10 bg-cream-100 hover:border-ink/30",
                  )}
                >
                  <input
                    type="radio"
                    name="deliveryMethod"
                    value={d.value}
                    checked={on}
                    onChange={() => setDelivery(d.value)}
                    className="sr-only"
                  />
                  <span className="text-sm font-semibold text-ink">{d.label}</span>
                  <span className="text-xs leading-relaxed text-ink-muted">{d.note}</span>
                </label>
              );
            })}
          </div>
          {errors.deliveryMethod ? (
            <p className="mt-1.5 text-xs font-semibold text-terracotta-dark">{errors.deliveryMethod}</p>
          ) : null}
        </fieldset>

        <fieldset>
          <p className="mb-3 text-sm font-medium text-ink">
            Payment option
            <span className="text-terracotta" aria-hidden>
              {" "}
              *
            </span>
          </p>
          <legend className="sr-only">Payment option</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                value: "DEPOSIT" as const,
                title: `${DEPOSIT_PERCENT}% down payment`,
                amount: priceCents > 0 ? formatCurrency(down) : `${DEPOSIT_PERCENT}%`,
                note:
                  priceCents > 0
                    ? `Reserves ${petName} now. The remaining ${formatCurrency(priceCents - down)} is due at handover.`
                    : `Reserves ${petName} now; the rest is due at handover.`,
              },
              {
                value: "FULL" as const,
                title: "Pay in full",
                amount: priceCents > 0 ? formatCurrency(priceCents) : "Full price",
                note: "One payment and you're done. Nothing more is due at handover.",
              },
            ].map((o) => {
              const on = plan === o.value;
              return (
                <label
                  key={o.value}
                  className={cn(
                    "relative flex cursor-pointer flex-col gap-1 rounded-2xl border-2 p-5 transition-colors",
                    "focus-within:ring-2 focus-within:ring-ink focus-within:ring-offset-2 focus-within:ring-offset-cream-50",
                    on ? "border-ink bg-cream-50" : "border-ink/10 bg-cream-100 hover:border-ink/30",
                  )}
                >
                  <input
                    type="radio"
                    name="paymentPlan"
                    value={o.value}
                    checked={on}
                    onChange={() => setPlan(o.value)}
                    className="sr-only"
                  />
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-ink">{o.title}</span>
                    <span
                      aria-hidden
                      className={cn(
                        "grid h-5 w-5 flex-none place-items-center rounded-full border-2",
                        on ? "border-ink bg-ink text-cream-50" : "border-ink/25",
                      )}
                    >
                      {on ? <Check className="h-3 w-3" /> : null}
                    </span>
                  </span>
                  <span className="font-display text-3xl tracking-tight text-ink">{o.amount}</span>
                  <span className="text-xs leading-relaxed text-ink-muted">{o.note}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8">
          <Segmented
            name="paymentMethod"
            legend="How you'll send the payment"
            hint="We never take card details on this site. Payment details come from us, by email and in your chat, after the video call."
            options={PAYMENT_METHODS.map((m) => ({ value: m.value, label: m.label }))}
            defaultValue=""
            onChange={setPayMethod}
            error={errors.paymentMethod}
          />
        </div>

        <OrderSummary
          petName={petName}
          priceCents={priceCents}
          plan={plan}
          delivery={delivery}
          payMethod={PAYMENT_METHODS.find((m) => m.value === payMethod)?.label ?? null}
        />
      </Section>

      {/* The filter that matters. The realities are inlined so the box can be
          ticked honestly without leaving the page. */}
      <div
        className={cn(
          "rounded-[1.75rem] border-2 p-5 transition-colors md:p-6",
          errors.acknowledgedBreedRealities
            ? "border-terracotta bg-terracotta/10"
            : "border-ink/10 bg-cream-100",
        )}
      >
        {realityCheck.length > 0 ? (
          <details className="group mb-4">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink">
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              What a {breed} will need from you
            </summary>
            <ul className="mt-3 space-y-2.5 border-l-2 border-ink/10 pl-4">
              {realityCheck.map((item) => (
                <li key={item.title} className="text-sm">
                  <span className="font-semibold">{item.title}.</span>{" "}
                  <span className="text-ink-muted">{item.body}</span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}

        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="acknowledgedBreedRealities"
            required
            className="mt-0.5 h-[18px] w-[18px] flex-shrink-0 accent-terracotta"
          />
          <span className="text-ink-soft">
            I understand what a {breed} needs — including the parts that would
            put me off — and I still want {petName}&rsquo;s pack.
          </span>
        </label>
        {errors.acknowledgedBreedRealities ? (
          <p className="mt-2 pl-[30px] text-xs font-semibold text-terracotta-dark">
            {errors.acknowledgedBreedRealities}
          </p>
        ) : null}

        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="isAdult"
            required
            className="mt-0.5 h-[18px] w-[18px] flex-shrink-0 accent-terracotta"
          />
          <span className="text-ink-soft">
            I am 18 or older, and the details above are true.
          </span>
        </label>
        {errors.isAdult ? (
          <p className="mt-2 pl-[30px] text-xs font-semibold text-terracotta-dark">{errors.isAdult}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted sm:max-w-xs">
          <ShieldCheck className="mt-px h-4 w-4 flex-shrink-0 text-sage-dark" />
          No payment, no card details, nothing reserved. We reply within one
          working day.
        </p>
        <Turnstile />
        <SubmitButton petName={petName} />
      </div>
    </form>
  );
}

function SubmitButton({ petName }: { petName: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="lg"
      disabled={pending}
      className="w-full gap-2 px-8 py-5 sm:w-auto"
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Sending your pack…
        </>
      ) : (
        <>
          <Mail className="h-4 w-4" />
          Email me {petName}&rsquo;s pack
          <ArrowRight className="h-4 w-4" />
        </>
      )}
    </Button>
  );
}

function SuccessPanel({
  petName,
  state,
}: {
  petName: string;
  state: Extract<PuppyPackState, { status: "success" }>;
}) {
  const next = [
    {
      title: "Read the pack",
      body: `It has the full price, ${petName}'s vet record, both parents' health testing, and our contract.`,
    },
    {
      title: "Reply with your questions",
      body: "Every one of them. The ones people feel silly asking are usually the important ones.",
    },
    {
      title: "We book a video call",
      body: `Twenty minutes, meeting ${petName} and their mother live. Only then does anything get reserved.`,
    },
  ];

  return (
    <div className="overflow-hidden rounded-[2rem] border border-sage bg-sage/20">
      <div className="p-8 text-center md:p-12">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ink text-cream-50">
          <Check className="h-8 w-8" />
        </div>
        <h3 className="mt-6 font-display text-3xl tracking-tight md:text-4xl">
          {state.emailed ? "Check your inbox." : "We have your enquiry."}
        </h3>
        <p className="mx-auto mt-3 max-w-lg leading-relaxed text-ink-soft">
          {state.message}
        </p>
      </div>

      <div className="border-t border-sage-dark/30 bg-cream-50 p-8 md:p-10">
        <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
          What happens next
        </h4>
        <ol className="mt-5 flex flex-col gap-5">
          {next.map((item, i) => (
            <li key={item.title} className="flex gap-4">
              <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-cream-50">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-7 border-t border-cream-300 pt-5 text-sm text-ink-muted">
          Nothing has been charged and nothing is reserved. If the email
          hasn&rsquo;t arrived in ten minutes, check your spam folder — then
          message us with the chat button and we&rsquo;ll send it again.
        </p>
      </div>
    </div>
  );
}

/** A numbered block of related questions. */
/**
 * Every figure the buyer will see on their invoice, worked out in the open:
 * the price, the delivery line, the plan's arithmetic, and when each amount
 * falls due. Same helpers as the invoice (depositFor), so they always agree.
 */
function OrderSummary({
  petName,
  priceCents,
  plan,
  delivery,
  payMethod,
}: {
  petName: string;
  priceCents: number;
  plan: "DEPOSIT" | "FULL";
  delivery: Delivery;
  payMethod: string | null;
}) {
  if (priceCents <= 0) return null;
  const full = plan === "FULL";
  const down = depositFor(priceCents);
  const dueFirst = full ? priceCents : down;
  const balance = priceCents - dueFirst;
  const pickup = delivery === "PICKUP";
  const deliveryName = DELIVERY_CHOICES.find((d) => d.value === delivery)?.label ?? "";
  const exact = (priceCents * DEPOSIT_PERCENT) / 100;
  const rounded = exact !== down;

  const Row = ({
    label,
    sub,
    value,
    strong,
  }: {
    label: React.ReactNode;
    sub?: React.ReactNode;
    value: React.ReactNode;
    strong?: boolean;
  }) => (
    <div className={cn("flex items-start justify-between gap-4 py-2.5", strong && "font-semibold text-ink")}>
      <div className="min-w-0">
        <p className={cn("text-sm", strong ? "text-ink" : "text-ink-soft")}>{label}</p>
        {sub ? <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{sub}</p> : null}
      </div>
      <p className={cn("flex-none text-right text-sm tabular-nums", strong ? "text-ink" : "text-ink-soft")}>
        {value}
      </p>
    </div>
  );

  return (
    <div
      aria-live="polite"
      className="mt-8 rounded-2xl border border-ink/10 bg-cream-100 p-5 md:p-6"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
        Your order, worked out
      </p>

      <div className="mt-3 divide-y divide-ink/10">
        <Row label={`${petName}, puppy price`} sub="As listed. No added fees." value={formatCurrency(priceCents)} />
        <Row
          label={`Delivery: ${deliveryName}`}
          sub={pickup ? "Collecting in person costs nothing." : "Quoted to you before you pay anything; never added without your agreement."}
          value={pickup ? formatCurrency(0) : "Quoted"}
        />
        <Row
          label="Total"
          sub={pickup ? undefined : "Plus the delivery quote"}
          value={formatCurrency(priceCents)}
          strong
        />
      </div>

      <div className="mt-4 rounded-xl bg-cream-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
          {full ? "Pay in full" : `${DEPOSIT_PERCENT}% down payment`}
        </p>
        <div className="mt-1 divide-y divide-ink/10">
          {full ? (
            <Row label="Payment in full" sub={`100% of ${formatCurrency(priceCents)}`} value={formatCurrency(priceCents)} />
          ) : (
            <>
              <Row
                label={`Down payment (${DEPOSIT_PERCENT}%)`}
                sub={
                  <>
                    {formatCurrency(priceCents)} × {DEPOSIT_PERCENT}% = {formatCurrency(exact)}
                    {rounded ? `, rounded to ${formatCurrency(down)}` : ""}
                  </>
                }
                value={formatCurrency(down)}
              />
              <Row
                label="Balance"
                sub={`${formatCurrency(priceCents)} − ${formatCurrency(down)}`}
                value={formatCurrency(balance)}
              />
            </>
          )}
        </div>
      </div>

      <div className="mt-4 divide-y divide-ink/10">
        <Row label="Due today" sub="Nothing is charged on this site." value={formatCurrency(0)} />
        <Row
          label="Due after your video call"
          sub={payMethod ? `By ${payMethod}. We send the details.` : "Choose a payment method above."}
          value={formatCurrency(dueFirst)}
          strong
        />
        <Row
          label="Due at handover"
          sub={pickup ? undefined : "Plus the delivery quote, if not already paid"}
          value={formatCurrency(balance)}
        />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink-muted">
        Your {full ? "payment" : "down payment"} is refundable in full for {DEPOSIT_REFUND_DAYS} days.
        {" "}{petName} stays listed until a payment reaches us.
      </p>
    </div>
  );
}

function Section({
  step,
  title,
  blurb,
  children,
}: {
  step: number;
  title: string;
  blurb: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.75rem] border border-ink/10 bg-cream-50 p-6 md:p-8">
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-ink font-display text-sm text-cream-50"
        >
          {step}
        </span>
        <div>
          <h3 className="font-display text-2xl tracking-tight">{title}</h3>
          <p className="mt-1 text-sm text-ink-muted">{blurb}</p>
        </div>
      </div>
      <div className="mt-7">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required ? (
          <span className="text-terracotta" aria-hidden>
            {" "}
            *
          </span>
        ) : (
          <span className="font-normal text-ink-muted"> (optional)</span>
        )}
      </label>
      {hint ? (
        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{hint}</p>
      ) : null}
      <div className="mt-2">{children}</div>
      {error ? (
        <p className="mt-1.5 text-xs font-semibold text-terracotta-dark">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Wraps a native select so it can carry a custom chevron. */
function SelectShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      {children}
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
      />
    </div>
  );
}

function Segmented({
  name,
  legend,
  hint,
  options,
  defaultValue,
  error,
  onChange,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: { value: string; label: string }[];
  defaultValue: string;
  error?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink">
        {legend}
        <span className="text-terracotta" aria-hidden>
          {" "}
          *
        </span>
      </legend>
      {hint ? (
        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{hint}</p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-2.5 text-sm font-medium transition",
              "border-ink/15 text-ink-soft hover:border-ink/40",
              "has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-cream-50",
              "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink has-[:focus-visible]:ring-offset-2",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={option.value === defaultValue}
              onChange={onChange ? () => onChange(option.value) : undefined}
              required
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-semibold text-terracotta-dark">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

function CheckCard({
  name,
  label,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  checked?: boolean;
  onChange?: (value: boolean) => void;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-2.5 rounded-2xl border p-4 text-sm transition",
        "border-ink/15 text-ink-soft hover:border-ink/40",
        "has-[:checked]:border-ink has-[:checked]:bg-cream-200",
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink has-[:focus-visible]:ring-offset-2",
      )}
    >
      <input
        type="checkbox"
        name={name}
        checked={onChange ? checked : undefined}
        onChange={onChange ? (e) => onChange(e.target.checked) : undefined}
        className="mt-0.5 h-[18px] w-[18px] flex-shrink-0 accent-terracotta"
      />
      <span>{label}</span>
    </label>
  );
}

function inputClass(error?: string) {
  return cn(
    "w-full rounded-xl border bg-cream-50 px-4 py-3 text-sm text-ink outline-none transition",
    "placeholder:text-ink-muted/60",
    "focus:border-ink focus:ring-2 focus:ring-ink/15",
    error ? "border-terracotta bg-terracotta/5" : "border-ink/15",
  );
}
