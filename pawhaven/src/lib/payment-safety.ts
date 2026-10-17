import { KENNEL } from "@/lib/kennel";

/**
 * How we actually take money, stated once.
 *
 * Deposits and balances move by bank transfer, Zelle or cheque (see
 * DEPOSIT_RAILS in lib/reservations.ts). Earlier copy promised "only through
 * our own checkout" and "never Zelle or wire transfer" — so the real deposit
 * email contradicted every warning before it and read like the scam it
 * warned about. Every email, the PDF and the puppy page now use this text.
 */
export const PAYMENT_METHODS_LINE =
  "Deposits and balances are paid by bank transfer, Zelle or cheque — never card-only links, Cash App, Venmo, gift cards or crypto.";

export function paymentSafetyText() {
  return (
    `We only take payment by bank transfer, Zelle or cheque, to the account named in a reservation email from an @${KENNEL.domain} address, ` +
    `and we confirm those details with you by phone before you send anything. ` +
    `We never ask for Cash App, Venmo, gift cards or crypto, and we never change payment details by text, WhatsApp or social media. ` +
    `If anyone using our name asks you to pay any other way, it is not us — forward it to ${KENNEL.fraudEmail}.`
  );
}
