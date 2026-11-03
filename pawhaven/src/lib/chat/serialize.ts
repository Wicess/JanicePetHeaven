import { customerVisibleReceipt } from "./rules";

/**
 * What crosses the wire for one message, per audience. One function each, so
 * the rule that a customer sees only ONE tick cannot be bypassed by a route
 * that forgot to strip `readAt`: the customer shape has no such field at all.
 *
 * Attachments are never a URL here. The key is private; the client asks for
 * it by message id through an ownership-checked route.
 */

export interface StoredMessage {
  readonly id: string;
  readonly fromCustomer: boolean;
  readonly isSystem: boolean;
  readonly body: string;
  readonly authorName: string | null;
  readonly createdAt: Date;
  readonly deliveredAt: Date | null;
  readonly readAt: Date | null;
  readonly attachmentKey: string | null;
  readonly attachmentType: string | null;
  readonly attachmentName: string | null;
  readonly editedAt: Date | null;
  readonly deletedAt: Date | null;
}

export type ChatSender = "CUSTOMER" | "ADMIN" | "SYSTEM";

export interface CustomerMessage {
  readonly id: string;
  readonly sender: ChatSender;
  readonly body: string;
  readonly createdAt: string;
  readonly receipt: "sent" | "delivered";
  readonly attachment: { readonly type: string; readonly name: string } | null;
  readonly edited: boolean;
  readonly deleted: boolean;
}

export interface AdminMessage extends Omit<CustomerMessage, "receipt"> {
  readonly authorName: string | null;
  readonly deliveredAt: string | null;
  /** Team-only. The second tick. */
  readonly readAt: string | null;
}

function sender(m: StoredMessage): ChatSender {
  if (m.isSystem) return "SYSTEM";
  return m.fromCustomer ? "CUSTOMER" : "ADMIN";
}

function attachment(m: StoredMessage) {
  return m.attachmentKey && m.attachmentType
    ? { type: m.attachmentType, name: m.attachmentName ?? "photo" }
    : null;
}

export function forCustomer(m: StoredMessage): CustomerMessage {
  const deleted = Boolean(m.deletedAt);
  return {
    id: m.id,
    sender: sender(m),
    body: deleted ? "" : m.body,
    createdAt: m.createdAt.toISOString(),
    receipt: customerVisibleReceipt(m),
    attachment: deleted ? null : attachment(m),
    edited: Boolean(m.editedAt),
    deleted,
  };
}

export function forAdmin(m: StoredMessage): AdminMessage {
  const deleted = Boolean(m.deletedAt);
  return {
    id: m.id,
    sender: sender(m),
    body: deleted ? "" : m.body,
    createdAt: m.createdAt.toISOString(),
    attachment: deleted ? null : attachment(m),
    edited: Boolean(m.editedAt),
    deleted,
    authorName: m.authorName,
    deliveredAt: m.deliveredAt?.toISOString() ?? null,
    readAt: m.readAt?.toISOString() ?? null,
  };
}
