/**
 * Money constants for a puppy reservation.
 *
 * Prices are public (KENNEL.publishPrices): each puppy page shows its price
 * and this deposit. Delivery is still quoted per puppy in the information
 * pack, because it depends on the buyer's address.
 */

/** Refundable reservation deposit, in cents. */
export const DEPOSIT_CENTS = 50_000;

/** Optional door-to-door ground delivery, in cents. */
export const DELIVERY_CENTS = 45_000;

/** How long after reserving the deposit can be refunded in full. */
export const DEPOSIT_REFUND_DAYS = 14;

/** Balance owed at pickup once the deposit is taken off the price. */
export function balanceCents(priceCents: number) {
  return Math.max(0, priceCents - DEPOSIT_CENTS);
}
