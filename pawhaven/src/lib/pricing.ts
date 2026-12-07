/**
 * Money constants for a puppy reservation.
 *
 * Prices are public (KENNEL.publishPrices): each puppy page shows its price
 * and this deposit. Delivery is still quoted per puppy in the information
 * pack, because it depends on the buyer's address.
 */

/** The down payment, as a share of the puppy's price. */
export const DEPOSIT_PERCENT = 30;

/** How a buyer pays: a 30% down payment now, or everything at once. */
export type PaymentPlanChoice = "DEPOSIT" | "FULL";

/** 30% of the price, rounded to the whole dollar so it reads cleanly in a memo. */
export function depositFor(priceCents: number): number {
  return Math.round((priceCents * DEPOSIT_PERCENT) / 100 / 100) * 100;
}

/** What is due now under a plan, before any delivery is added. */
export function dueNowFor(plan: PaymentPlanChoice, priceCents: number): number {
  return plan === "FULL" ? priceCents : depositFor(priceCents);
}

/** Optional door-to-door ground delivery, in cents. */
export const DELIVERY_CENTS = 45_000;

/** How long after reserving the deposit can be refunded in full. */
export const DEPOSIT_REFUND_DAYS = 14;

/** Balance owed at pickup once the down payment is taken off the price. */
export function balanceCents(priceCents: number) {
  return Math.max(0, priceCents - depositFor(priceCents));
}
