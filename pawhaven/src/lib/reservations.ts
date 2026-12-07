/**
 * Reservation domain logic — the deposit state machine and everything that
 * hangs off it.
 *
 * Why this file exists at all: `pricing.ts` has always defined a $500
 * refundable deposit with a fourteen-day window, and the emailed pack quotes
 * both to the buyer — but until now nothing recorded whether a deposit had
 * actually been taken. The operator could not answer "who has paid, on what,
 * and when does their refund window close" from the database. This module is
 * that answer.
 *
 * The one rule worth protecting: **no state below advances on its own.** There
 * is no processor webhook in this system. Every transition is a human reading a
 * bank statement and clicking a button, and the model should stay honest about
 * that rather than implying automation that does not exist.
 */

import type { DepositRail, PaymentPlan, ReservationState } from "@prisma/client";
import { KENNEL } from "@/lib/kennel";
import {
  DELIVERY_CENTS,
  DEPOSIT_REFUND_DAYS,
} from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Reference codes
// ---------------------------------------------------------------------------

/**
 * No O/0, no I/1. This code gets read down a phone line and typed into a bank
 * transfer reference field by someone who will not check it twice, so the
 * alphabet excludes every pair that is ambiguous in a sans-serif font.
 */
const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Uses Web Crypto rather than `node:crypto` on purpose. This module is imported
 * by the reservation panel, which is a client component — a `node:` import here
 * fails the production build with an unhandled-scheme error even though the
 * client never calls this function. `globalThis.crypto` is available in Node 18+,
 * Edge and the browser, so one module serves all three.
 */
export function generateReference(): string {
  const bytes = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += REFERENCE_ALPHABET[bytes[i] % REFERENCE_ALPHABET.length];
  }
  return `JPH-${out.slice(0, 3)}-${out.slice(3)}`;
}

// ---------------------------------------------------------------------------
// Money
// ---------------------------------------------------------------------------

export interface ReservationMoney {
  puppyPriceCents: number;
  /** Due now: the 30% down payment, or the whole total when paying in full. */
  depositCents: number;
  /** True when the buyer chose to pay everything at once. */
  full: boolean;
  deliveryCents: number;
  /** Price + delivery. What the buyer owes in total. */
  totalCents: number;
  /** Total less the deposit. Due at collection. */
  balanceCents: number;
}

export function reservationMoney(input: {
  puppyPriceCents: number;
  depositCents: number;
  deliveryCents: number;
  paymentPlan?: PaymentPlan | null;
}): ReservationMoney {
  const totalCents = input.puppyPriceCents + input.deliveryCents;
  const full = input.paymentPlan === "FULL";
  // Paying in full means the whole total is due now, delivery included, so a
  // delivery fee added later can never leave a stray balance behind.
  const depositCents = full ? totalCents : input.depositCents;
  return {
    puppyPriceCents: input.puppyPriceCents,
    deliveryCents: input.deliveryCents,
    depositCents,
    full,
    totalCents,
    balanceCents: Math.max(0, totalCents - depositCents),
  };
}
export const DEFAULT_DELIVERY_CENTS = DELIVERY_CENTS;

/** The refund window a buyer is promised, from the moment the deposit lands. */
export function refundDeadlineFrom(paidAt: Date): Date {
  return new Date(paidAt.getTime() + DEPOSIT_REFUND_DAYS * 24 * 60 * 60 * 1000);
}

export function daysUntil(date: Date): number {
  return Math.ceil((date.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
}

// ---------------------------------------------------------------------------
// Rails
// ---------------------------------------------------------------------------

/**
 * Where deposits actually land.
 *
 * These read from env with a placeholder fallback so a settings-table outage —
 * or simply P13 not being built yet — can never take the reservation flow down.
 * When P13 lands it should populate these from the database and keep the env
 * read as the last-good fallback.
 *
 * `destinationLabel` is the single most important string in this module. A
 * vague label here ("Account") is the number one source of operator error;
 * naming the exact thing to paste ("Account number and routing number") is what
 * stops a buyer being sent a Zelle handle when they asked for a wire.
 */
export interface RailConfig {
  label: string;
  /** Label for the one field the operator fills in. */
  destinationLabel: string;
  destinationPlaceholder: string;
  /** Pre-filled from config so the operator types only the destination. */
  accountName: string;
  /** Rendered into the buyer's instructions, in order. */
  steps: (ctx: InstructionContext) => string[];
}

export interface InstructionContext {
  /** Paying everything at once: no balance line, "payment" not "down payment". */
  full: boolean;
  reference: string;
  depositLabel: string;
  balanceLabel: string;
  totalLabel: string;
  accountName: string;
  destination: string;
  puppyName: string;
  refundDays: number;
}

const ENV_ACCOUNT_NAME =
  process.env.KENNEL_ACCOUNT_NAME ?? KENNEL.legalName;

const pay = (c: InstructionContext) => (c.full ? "payment" : "down payment");
const balanceLine = (c: InstructionContext) =>
  c.full
    ? [`This pays for ${c.puppyName} in full (${c.totalLabel}); nothing more is due at collection.`]
    : [`The remaining ${c.balanceLabel} is due when you collect, bringing the total to ${c.totalLabel}.`];

export const DEPOSIT_RAILS: Record<DepositRail, RailConfig> = {
  BANK_TRANSFER: {
    label: "Bank transfer (ACH or wire)",
    destinationLabel: "Account number and routing number",
    destinationPlaceholder: "Acct 000123456789 · Routing 053000196",
    accountName: ENV_ACCOUNT_NAME,
    steps: (c) => [
      `Send ${c.depositLabel} to ${c.accountName}, ${c.destination}.`,
      `Put ${c.reference} in the transfer reference field. This is how we match your payment to ${c.puppyName} — a transfer without it can take several days to trace.`,
      `Reply to this email once it is sent. We confirm every payment by hand, usually the same working day.`,
      `Your ${pay(c)} is refundable in full for ${c.refundDays} days from the day it reaches us.`,
      ...balanceLine(c),
    ],
  },
  ZELLE: {
    label: "Zelle",
    destinationLabel: "Zelle email address or US mobile number",
    destinationPlaceholder: "deposits@janicepetheaven.com",
    accountName: ENV_ACCOUNT_NAME,
    steps: (c) => [
      `Send ${c.depositLabel} by Zelle to ${c.destination}, registered to ${c.accountName}.`,
      `Put ${c.reference} in the memo so we can match it to ${c.puppyName}.`,
      `Zelle has a daily limit on most accounts. If ${c.depositLabel} exceeds yours, reply and we will send bank transfer details instead.`,
      `Your ${pay(c)} is refundable in full for ${c.refundDays} days from the day it reaches us.`,
      ...balanceLine(c),
    ],
  },
  CHECK: {
    label: "Cheque by post",
    destinationLabel: "Postal address cheques should be sent to",
    destinationPlaceholder: KENNEL.address,
    accountName: ENV_ACCOUNT_NAME,
    steps: (c) => [
      `Make a cheque for ${c.depositLabel} payable to ${c.accountName}.`,
      `Write ${c.reference} on the back and post it to ${c.destination}.`,
      `We confirm the ${pay(c)} once the cheque clears, which is usually five to seven working days after it arrives. ${c.puppyName} is held for you from the day it clears, not the day you post it.`,
      `Your ${pay(c)} is refundable in full for ${c.refundDays} days from the day it clears.`,
      ...balanceLine(c),
    ],
  },
  CASH_ON_COLLECTION: {
    label: "Cash on collection",
    destinationLabel: "Where the handover happens",
    destinationPlaceholder: KENNEL.address,
    accountName: ENV_ACCOUNT_NAME,
    steps: (c) => [
      `No deposit is taken in advance on this arrangement, so ${c.puppyName} is not held until you arrive.`,
      `Bring the full ${c.totalLabel} in cash to ${c.destination}.`,
      `Quote ${c.reference} when you arrive.`,
      `Because nothing is paid up front there is no refund window to run — if someone else deposits on ${c.puppyName} first, they take priority.`,
    ],
  },
};

/**
 * Builds the buyer's instructions from the rail template.
 *
 * The operator never types this prose. They pick a rail and fill in one
 * destination field; everything else — the amounts, the reference, the refund
 * window, the balance arithmetic — is derived here. That is what makes every
 * buyer's copy identical and correct, and it is why there is no free-text
 * instructions field anywhere in the admin UI.
 */
export function buildInstructions(input: {
  rail: DepositRail;
  destination: string;
  accountName?: string | null;
  reference: string;
  puppyName: string;
  money: ReservationMoney;
}): string {
  const config = DEPOSIT_RAILS[input.rail];
  const ctx: InstructionContext = {
    full: input.money.full,
    reference: input.reference,
    depositLabel: formatCurrency(input.money.depositCents),
    balanceLabel: formatCurrency(input.money.balanceCents),
    totalLabel: formatCurrency(input.money.totalCents),
    accountName: input.accountName?.trim() || config.accountName,
    destination: input.destination.trim(),
    puppyName: input.puppyName,
    refundDays: DEPOSIT_REFUND_DAYS,
  };
  return config
    .steps(ctx)
    .map((step, i) => `${i + 1}. ${step}`)
    .join("\n");
}

// ---------------------------------------------------------------------------
// State machine
// ---------------------------------------------------------------------------

export const RESERVATION_STATE_LABEL: Record<ReservationState, string> = {
  AWAITING_DETAILS: "Awaiting details",
  DETAILS_SENT: "Details sent",
  PROOF_SUBMITTED: "Proof submitted",
  DEPOSIT_PAID: "Deposit paid",
  BALANCE_PAID: "Paid in full",
  REJECTED: "Proof rejected",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

/** One line of operator-facing context per state. */
export const RESERVATION_STATE_HINT: Record<ReservationState, string> = {
  AWAITING_DETAILS:
    "Nothing has been sent to the buyer yet. Pick a rail and send payment details.",
  DETAILS_SENT:
    "The buyer has instructions and we are waiting on their transfer.",
  PROOF_SUBMITTED:
    "The buyer says they have paid. Check the bank before confirming.",
  DEPOSIT_PAID:
    "Deposit confirmed and the puppy is on hold. Balance is due at collection.",
  BALANCE_PAID: "Paid in full. Nothing further is owed.",
  REJECTED:
    "The reference did not match anything. The buyer can re-submit against the same instructions.",
  CANCELLED: "This reservation is closed and the puppy was released.",
  REFUNDED: "The deposit was returned and the puppy was released.",
};

/**
 * Legal transitions. Anything not listed is refused server-side — the UI hides
 * illegal buttons, but the UI is not the guard.
 */
const TRANSITIONS: Record<ReservationState, ReservationState[]> = {
  AWAITING_DETAILS: ["DETAILS_SENT", "CANCELLED"],
  DETAILS_SENT: ["PROOF_SUBMITTED", "DEPOSIT_PAID", "CANCELLED"],
  PROOF_SUBMITTED: ["DEPOSIT_PAID", "REJECTED", "CANCELLED"],
  // Re-sending details from REJECTED loops back to DETAILS_SENT. A payment
  // that turns up after a rejection can still be confirmed directly.
  REJECTED: ["DETAILS_SENT", "PROOF_SUBMITTED", "DEPOSIT_PAID", "CANCELLED"],
  DEPOSIT_PAID: ["BALANCE_PAID", "REFUNDED", "CANCELLED"],
  BALANCE_PAID: [],
  CANCELLED: [],
  REFUNDED: [],
};

export function canTransition(
  from: ReservationState,
  to: ReservationState,
): boolean {
  return TRANSITIONS[from].includes(to);
}

/** States in which the puppy should be held off the public grid. */
export const HOLDING_STATES: ReservationState[] = [
  "DETAILS_SENT",
  "PROOF_SUBMITTED",
  "DEPOSIT_PAID",
  "BALANCE_PAID",
];

/** States that are done, one way or another. */
export const CLOSED_STATES: ReservationState[] = [
  "BALANCE_PAID",
  "CANCELLED",
  "REFUNDED",
];

/**
 * Only DEPOSIT_PAID and beyond represent money actually received.
 *
 * Deliberate, and worth leaving alone: a dashboard that counts DETAILS_SENT as
 * revenue is counting hope. Confirmed value means a human saw it in the bank.
 */
export const CONFIRMED_VALUE_STATES: ReservationState[] = [
  "DEPOSIT_PAID",
  "BALANCE_PAID",
];

export function isConfirmedValue(state: ReservationState): boolean {
  return CONFIRMED_VALUE_STATES.includes(state);
}

/** Semantic tone for the status pill, mapped to the site's palette. */
export type StatusTone =
  | "neutral"
  | "pending"
  | "progress"
  | "success"
  | "danger";

export const RESERVATION_STATE_TONE: Record<ReservationState, StatusTone> = {
  AWAITING_DETAILS: "neutral",
  DETAILS_SENT: "progress",
  PROOF_SUBMITTED: "pending",
  DEPOSIT_PAID: "success",
  BALANCE_PAID: "success",
  REJECTED: "danger",
  CANCELLED: "danger",
  REFUNDED: "neutral",
};
