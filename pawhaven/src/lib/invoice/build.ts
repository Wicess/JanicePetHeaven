import "server-only";
import type { DepositRail } from "@prisma/client";
import { KENNEL } from "@/lib/kennel";
import { DEPOSIT_PERCENT, DEPOSIT_REFUND_DAYS, depositFor, type PaymentPlanChoice } from "@/lib/pricing";
import { DEPOSIT_RAILS, type ReservationMoney } from "@/lib/reservations";
import { formatCurrency, formatPetAge } from "@/lib/utils";
import type { InvoiceData, InvoiceRow } from "./types";

/**
 * Domain records → InvoiceData. All wording and arithmetic for the three
 * invoices lives here, so the image never states a figure the database or the
 * emails do not.
 */

const dateLabel = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });

/** "5555550100" or "+1 555-555-0100" → "(555) 555-0100"; anything else as typed. */
export function formatPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const d = raw.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : raw.trim();
}

const SAFETY_NOTE =
  `Payment details only ever come from an @${KENNEL.domain} address or this chat, and we never ask for ` +
  `Cash App, Venmo, gift cards or crypto. If anyone asks you to pay another way, it is not us.`;

export interface InvoicePet {
  readonly name: string;
  readonly breedPrimary: string | null;
  readonly sex: string;
  readonly color: string | null;
  readonly ageMonths: number | null;
  readonly microchipId?: string | null;
}

function puppyFacts(pet: InvoicePet): InvoiceRow[] {
  const sex = pet.sex === "MALE" ? "Boy" : pet.sex === "FEMALE" ? "Girl" : null;
  return [
    pet.breedPrimary ? { label: "Breed", value: pet.breedPrimary } : null,
    sex ? { label: "Sex", value: sex } : null,
    pet.color ? { label: "Color", value: pet.color } : null,
    pet.ageMonths != null ? { label: "Age", value: formatPetAge(pet.ageMonths) } : null,
    pet.microchipId ? { label: "Microchip", value: pet.microchipId } : null,
  ].filter((r): r is InvoiceRow => r !== null);
}

/** A short, quotable number for an enquiry (its id is a cuid). */
export function enquiryNumber(id: string): string {
  return `JPH-${id.slice(-6).toUpperCase()}`;
}

/** Sent the moment a family asks for a puppy: the full price, nothing due yet. */
const PAY_METHOD_LABEL: Record<string, string> = {
  ZELLE: "Zelle",
  BANK_TRANSFER: "Bank transfer",
  CHECK: "Check",
};

export function puppyRequestInvoice(input: {
  readonly enquiryId: string;
  readonly createdAt: Date;
  readonly pet: InvoicePet;
  readonly priceCents: number;
  readonly photo: string | null;
  readonly buyer: { name: string; email: string; phone: string; postalCode: string; address?: string[] };
  readonly plan: PaymentPlanChoice;
  readonly delivery?: "PICKUP" | "GROUND" | "FLIGHT_NANNY" | null;
  readonly paymentMethod?: string | null;
}): InvoiceData {
  const { pet, priceCents, buyer } = input;
  const breed = pet.breedPrimary ?? "puppy";
  const full = input.plan === "FULL";
  const deposit = full ? priceCents : depositFor(priceCents);
  const pickup = input.delivery === "PICKUP";
  const deliveryLine = !input.delivery
    ? { name: "Delivery or collection", detail: `Collect by appointment, or door-to-door delivery to ${buyer.postalCode}` }
    : pickup
      ? { name: "Collection in person", detail: "At our home, by appointment" }
      : input.delivery === "GROUND"
        ? { name: "Ground delivery", detail: `Driven to your door, ${buyer.postalCode}` }
        : { name: "Flight nanny", detail: "Hand-over at your nearest major airport" };
  const method = PAY_METHOD_LABEL[input.paymentMethod ?? ""] ?? null;
  return {
    title: "Invoice",
    numberLabel: "Puppy request",
    number: enquiryNumber(input.enquiryId),
    date: dateLabel(input.createdAt),
    status: { label: "Requested · nothing to pay yet", tone: "info" },
    billTo: {
      name: buyer.name,
      email: buyer.email,
      phone: formatPhone(buyer.phone),
      address: buyer.address?.length ? buyer.address : [`ZIP ${buyer.postalCode}`],
    },
    puppy: { name: pet.name, photo: input.photo, facts: puppyFacts(pet) },
    lines: [
      { name: `${pet.name}, ${breed} puppy`, detail: "Price as listed, nothing added", qty: 1, unitCents: priceCents },
      {
        ...deliveryLine,
        qty: 1,
        unitCents: null,
        amountLabel: pickup ? "Free" : "Quoted to you",
      },
    ],
    totals: [
      { label: "Puppy price", value: formatCurrency(priceCents) },
      { label: "Delivery", value: pickup ? "Free" : input.delivery ? "Quoted separately" : "Quoted to you" },
      ...(full
        ? [
            { label: "Payment plan", value: "Pay in full" },
            { label: "Balance at handover", value: formatCurrency(0) },
          ]
        : [
            {
              label: `Down payment (${DEPOSIT_PERCENT}% of ${formatCurrency(priceCents)})`,
              value: formatCurrency(deposit),
            },
            {
              label: "Balance at handover",
              value: `${formatCurrency(priceCents)} - ${formatCurrency(deposit)} = ${formatCurrency(priceCents - deposit)}`,
            },
          ]),
      ...(method ? [{ label: "Paying by", value: method }] : []),
    ],
    due: {
      label: full ? "Payment in full" : `Down payment (${DEPOSIT_PERCENT}%)`,
      cents: deposit,
      caption: `Not due yet. We send payment details after your video call. Refundable in full for ${DEPOSIT_REFUND_DAYS} days.`,
    },
    notes: [
      `Next step: a short video call where you meet ${pet.name} live and ask us anything.`,
      `${pet.name} stays listed until a payment reaches us, so tell us early if you want to go ahead.`,
      SAFETY_NOTE,
    ],
  };
}

/** Sent when the team sends deposit details: what to pay, where, with which reference. */
export function reservationInvoice(input: {
  readonly reference: string;
  readonly sentAt: Date;
  readonly pet: InvoicePet;
  readonly photo: string | null;
  readonly buyer: { name: string; email: string; phone: string | null };
  readonly money: ReservationMoney;
  readonly rail: DepositRail;
  readonly accountName: string;
  readonly destination: string;
  readonly steps: readonly string[];
}): InvoiceData {
  const { pet, money, rail } = input;
  const railConfig = DEPOSIT_RAILS[rail];
  const cash = rail === "CASH_ON_COLLECTION";
  const breed = pet.breedPrimary ?? "puppy";
  return {
    title: "Invoice",
    numberLabel: "Reservation",
    number: input.reference,
    date: dateLabel(input.sentAt),
    status: cash
      ? { label: "Payable at collection", tone: "pending" }
      : { label: money.full ? "Awaiting payment" : "Awaiting down payment", tone: "pending" },
    billTo: { name: input.buyer.name, email: input.buyer.email, phone: formatPhone(input.buyer.phone) },
    puppy: { name: pet.name, photo: input.photo, facts: puppyFacts(pet) },
    lines: [
      { name: `${pet.name}, ${breed} puppy`, detail: "Price as quoted, nothing added", qty: 1, unitCents: money.puppyPriceCents },
      money.deliveryCents > 0
        ? { name: "Door-to-door delivery", detail: "Accompanied, never cargo", qty: 1, unitCents: money.deliveryCents }
        : { name: "Collection", detail: "By appointment", qty: 1, unitCents: null, amountLabel: "Included" },
    ],
    totals: cash || money.full
      ? [{ label: "Total", value: formatCurrency(money.totalCents) }]
      : [
          { label: "Total", value: formatCurrency(money.totalCents) },
          { label: `Down payment due now (${DEPOSIT_PERCENT}%)`, value: formatCurrency(money.depositCents) },
          { label: "Balance at collection", value: formatCurrency(money.balanceCents), muted: true },
        ],
    due: cash
      ? { label: "Due at collection", cents: money.totalCents, caption: `Quote ${input.reference} when you arrive.` }
      : {
          label: money.full ? "Pay in full now" : "Down payment due now",
          cents: money.depositCents,
          caption: `Use ${input.reference} as the payment reference. Refundable in full for ${DEPOSIT_REFUND_DAYS} days.`,
        },
    payment: {
      method: railConfig.label,
      rows: [
        { label: "Pay to", value: input.accountName },
        { label: railConfig.destinationLabel, value: input.destination },
        { label: "Reference", value: input.reference },
        { label: "Amount", value: formatCurrency(cash ? money.totalCents : money.depositCents) },
      ],
      steps: input.steps,
    },
    notes: [SAFETY_NOTE],
  };
}

/** Sent when a shop order is placed. No card is taken online. */
export function shopOrderInvoice(input: {
  readonly number: string;
  readonly createdAt: Date;
  readonly buyer: { name: string; email: string; address: string[] };
  readonly items: readonly { productName: string; variantName: string | null; quantity: number; unitPriceCents: number }[];
  readonly subtotalCents: number;
  readonly shippingCents: number;
  readonly totalCents: number;
}): InvoiceData {
  return {
    title: "Invoice",
    numberLabel: "Order",
    number: input.number,
    date: dateLabel(input.createdAt),
    status: { label: "Awaiting payment", tone: "pending" },
    billTo: { name: input.buyer.name, email: input.buyer.email, address: input.buyer.address },
    lines: input.items.map((i) => ({
      name: i.productName,
      detail: i.variantName,
      qty: i.quantity,
      unitCents: i.unitPriceCents,
    })),
    totals: [
      { label: "Subtotal", value: formatCurrency(input.subtotalCents) },
      { label: "Shipping", value: input.shippingCents === 0 ? "Free" : formatCurrency(input.shippingCents) },
    ],
    due: {
      label: "Total due",
      cents: input.totalCents,
      caption: "We will send payment details in this chat. Your order ships once payment arrives.",
    },
    notes: [SAFETY_NOTE],
  };
}
