import { KENNEL } from "@/lib/kennel";

/**
 * The one system line in a new conversation, posted after the customer's
 * first message. It acknowledges and asks nothing: no canned questions, and
 * no promise that can go stale (a response time, a price, an availability).
 */
export const WELCOME_MESSAGE =
  `Thanks for writing to ${KENNEL.name}. A real person on our team reads every ` +
  "message and will reply right here. If you leave the site, we will answer by email.";
