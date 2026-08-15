/**
 * Money constants for a puppy reservation.
 *
 * These figures are deliberately NOT rendered on any public page. The price,
 * the deposit and the optional extras are disclosed in the information pack
 * the visitor requests by email, so the enquiry form is what gates them.
 * Consequently the only places allowed to import these are the PDF builder and
 * the confirmation email — if you find yourself importing them into a page
 * component, that is the bug.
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
