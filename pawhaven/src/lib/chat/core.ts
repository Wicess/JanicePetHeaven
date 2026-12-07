import "server-only";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { isAdminRole } from "@/lib/permissions";
import { DELIVERY_STATES } from "@/lib/locations";
import { clientIpFrom } from "@/lib/chat/client-ip";
import { pingStaff, pingThread } from "@/lib/chat/live-topic";
import { deleteChatObject } from "@/lib/chat/storage";
import { isVisitorId, VISITOR_COOKIE, VISITOR_MAX_AGE } from "@/lib/chat/visitor-cookie";
import { deriveDisplayName, newPublicId, previewLine } from "@/lib/chat/rules";

/**
 * Live chat — the server side (ported from Splash Republic's lib/chat/core.ts).
 *
 * ── How a visitor's thread is found ─────────────────────────────────────────
 * By the chat visitor cookie ONLY: httpOnly, an unguessable UUID, proof that
 * this is the same browser. The public sign-in on this site is passwordless and
 * checks only that an email is well formed, so an email — typed into the chat
 * or carried by a session — is UNVERIFIED. Looking a thread up by it would let
 * anyone read a stranger's conversation by typing their address. An email is
 * stored so the team knows who they are talking to, and never used to
 * retrieve anything.
 *
 * ── The one exception: a VERIFIED account, for cross-device ──────────────────
 * The browser cookie alone can never follow a buyer to a new phone or laptop.
 * So a thread also carries `userId`, and a signed-in customer whose account is
 * VERIFIED (`User.emailVerified` — set only when they open a signed magic link
 * we emailed to their inbox, lib/order-login.ts + /account/access) may also
 * reach it by that id. This keeps the same guarantee: a bare passwordless
 * sign-in (unverified) still resolves by cookie only and can read nobody
 * else's chat. See currentCustomer / findCustomerThread below.
 */

/**
 * The signed-in customer, if any, for cross-device thread resolution.
 *
 * Returns null for anonymous visitors AND for staff/admins (an operator must
 * never pull a customer thread into the public widget). `verified` gates the
 * cross-device lookup: it is true only once the account's email is verified,
 * which on this site means they opened a signed magic link delivered to that
 * inbox — real proof of control, unlike the passwordless sign-in.
 */
export async function currentCustomer(): Promise<{ id: string; verified: boolean } | null> {
  let user;
  try {
    user = await getSession();
  } catch {
    return null; // A sleeping DB must never break chat resolution.
  }
  if (!user || isAdminRole(user.role)) return null;
  const row = await db.user.findUnique({
    where: { id: user.id },
    select: { emailVerified: true },
  });
  return { id: user.id, verified: Boolean(row?.emailVerified) };
}

/**
 * The thread for this request, matched by the browser cookie and — only for a
 * verified account — by account id too, so a returning buyer finds the same
 * conversation on another device. Most recent wins when both resolve.
 */
export async function findCustomerThread(
  visitor: string | null,
  customer: { id: string; verified: boolean } | null,
) {
  const or: { visitorId?: string; userId?: string }[] = [];
  if (visitor) or.push({ visitorId: visitor });
  if (customer?.verified) or.push({ userId: customer.id });
  if (or.length === 0) return null;
  return db.supportThread.findFirst({
    where: { OR: or },
    orderBy: { lastMessageAt: "desc" },
  });
}

/**
 * One call for the customer read paths (poll, unread, attachment): the visitor
 * cookie (never minted here), the signed-in customer, and their thread.
 */
export async function resolveCustomerThread(): Promise<{
  visitor: string | null;
  customer: { id: string; verified: boolean } | null;
  thread: Awaited<ReturnType<typeof findCustomerThread>>;
}> {
  const visitor = await visitorId(false);
  const customer = await currentCustomer();
  const thread = await findCustomerThread(visitor, customer);
  return { visitor, customer, thread };
}

/** Read the visitor id, optionally minting one. Only a route may mint. */
export async function visitorId(create: boolean): Promise<string | null> {
  const store = await cookies();
  const existing = store.get(VISITOR_COOKIE)?.value;
  if (isVisitorId(existing)) return existing;
  if (!create) return null;
  const minted = randomUUID();
  store.set(VISITOR_COOKIE, minted, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: VISITOR_MAX_AGE,
    path: "/",
  });
  return minted;
}

export async function clientIp(): Promise<string | null> {
  return clientIpFrom(await headers());
}

export async function isBlocked(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const row = await db.blockedIp.findUnique({ where: { ip }, select: { ip: true } });
  return Boolean(row);
}

/** This visitor's thread, without creating one. */
export async function findThread(visitor: string | null) {
  if (!visitor) return null;
  return db.supportThread.findFirst({
    where: { visitorId: visitor },
    orderBy: { lastMessageAt: "desc" },
  });
}

// ─── Threads ────────────────────────────────────────────────────────────────

async function reservePublicId(): Promise<string> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = newPublicId();
    const taken = await db.supportThread.findUnique({
      where: { publicId: candidate },
      select: { id: true },
    });
    if (!taken) return candidate;
  }
  return `JP-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

/**
 * Find or create this visitor's thread, then backfill whatever identity has
 * been learned.
 *
 * `customer` is the signed-in buyer (never an admin — see currentCustomer).
 * When present we resolve the existing thread by cookie OR verified account,
 * so a logged-in buyer on a new device keeps one conversation instead of
 * forking a second, and we stamp the account id onto the thread. Stamping is
 * safe regardless of `verified`: the account id is only ever READ back for a
 * verified account, so an unverified sign-in can bind but not retrieve.
 */
export async function ensureThread(input: {
  readonly visitor: string;
  readonly email?: string | null;
  readonly name?: string | null;
  readonly customer?: { id: string; verified: boolean } | null;
}) {
  const email = input.email?.trim().toLowerCase() || null;
  const name = input.name?.trim() || null;
  const userId = input.customer?.id ?? null;
  const existing = await findCustomerThread(input.visitor, input.customer ?? null);

  if (existing) {
    const patch: {
      email?: string;
      name?: string;
      displayName?: string;
      publicId?: string;
      userId?: string;
    } = {};
    if (!existing.email && email) patch.email = email;
    if (!existing.name && name) patch.name = name;
    if (!existing.userId && userId) patch.userId = userId;
    if (!existing.publicId) patch.publicId = await reservePublicId();
    if (patch.email || patch.name || !existing.displayName) {
      patch.displayName = deriveDisplayName({
        name: patch.name ?? existing.name,
        email: patch.email ?? existing.email,
        publicId: patch.publicId ?? existing.publicId,
      });
    }
    if (Object.keys(patch).length === 0) return existing;
    return db.supportThread.update({ where: { id: existing.id }, data: patch });
  }

  const publicId = await reservePublicId();
  return db.supportThread.create({
    data: {
      visitorId: input.visitor,
      userId,
      publicId,
      email,
      name,
      displayName: deriveDisplayName({ name, email, publicId }),
    },
  });
}

/*
  Neon waking from suspend can take longer than Prisma's default interactive
  transaction limits (2s to connect, 5s to finish); a timed-out transaction
  here is a customer's message that did not save.
*/
const TX_LIMITS = { maxWait: 15_000, timeout: 20_000 } as const;

/**
 * Append a message AND update the thread summary in one transaction, so the
 * inbox preview and unread badges can never drift from the messages.
 */
export async function postMessage(input: {
  readonly threadId: string;
  readonly fromCustomer: boolean;
  readonly body: string;
  readonly authorName?: string | null;
  readonly isSystem?: boolean;
  readonly attachment?: { key: string; contentType: string; name: string } | null;
  readonly ip?: string | null;
}) {
  const now = new Date();
  const created = await db.$transaction(async (tx) => {
    const message = await tx.supportMessage.create({
      data: {
        threadId: input.threadId,
        fromCustomer: input.fromCustomer,
        body: input.body,
        authorName: input.authorName ?? null,
        isSystem: input.isSystem ?? false,
        attachmentKey: input.attachment?.key ?? null,
        attachmentType: input.attachment?.contentType ?? null,
        attachmentName: input.attachment?.name ?? null,
        createdAt: now,
      },
    });
    await tx.supportThread.update({
      where: { id: input.threadId },
      data: {
        // A system message never becomes the preview: the inbox should show
        // what the customer asked, not the site's own acknowledgement.
        ...(input.isSystem
          ? {}
          : {
              lastMessageAt: now,
              lastMessageText: previewLine(input.body, input.attachment?.contentType),
              lastSender: input.fromCustomer ? "CUSTOMER" : "ADMIN",
            }),
        isOpen: true,
        ...(input.fromCustomer
          ? {
              unreadForAdmin: { increment: 1 },
              customerLastSeenAt: now,
              ...(input.ip ? { lastIp: input.ip } : {}),
            }
          : input.isSystem
            ? {}
            : { unreadForCustomer: { increment: 1 } }),
      },
    });
    return message;
  }, TX_LIMITS);

  // Wake whoever is waiting, after the commit. The customer's own request
  // already carries the system acknowledgement back, so that pings nobody.
  if (input.fromCustomer) pingStaff();
  else if (!input.isSystem) pingThread(input.threadId);
  return created;
}

/** The other side's messages reached this side's device. One tick. */
export async function markDelivered(threadId: string, recipient: "CUSTOMER" | "ADMIN") {
  const { count } = await db.supportMessage.updateMany({
    where: { threadId, fromCustomer: recipient === "ADMIN", deliveredAt: null },
    data: { deliveredAt: new Date() },
  });
  return count;
}

/**
 * Clear one side's unread counter and stamp the other side's messages read,
 * then ping the other side so its ticks update without anybody polling.
 */
export async function markRead(threadId: string, reader: "CUSTOMER" | "ADMIN") {
  const otherIsCustomer = reader === "ADMIN";
  await db.$transaction(async (tx) => {
    const now = new Date();
    await tx.supportMessage.updateMany({
      where: { threadId, fromCustomer: otherIsCustomer, readAt: null },
      data: { readAt: now },
    });
    // Read implies delivered.
    await tx.supportMessage.updateMany({
      where: { threadId, fromCustomer: otherIsCustomer, deliveredAt: null },
      data: { deliveredAt: now },
    });
    await tx.supportThread.update({
      where: { id: threadId },
      data:
        reader === "ADMIN"
          ? { unreadForAdmin: 0, adminLastSeenAt: now }
          : { unreadForCustomer: 0, customerLastSeenAt: now },
    });
  }, TX_LIMITS);
  if (reader === "ADMIN") pingThread(threadId);
  else pingStaff();
}

/**
 * How often a customer's "last seen" stamp is actually written while their
 * chat is open — throttle the write frequency, never drop the data.
 */
const PRESENCE_WRITE_EVERY_MS = 60_000;

/** The customer's open panel fetched: receipts when something is unread, else a throttled presence stamp. */
export async function customerViewing(thread: {
  readonly id: string;
  readonly unreadForCustomer: number;
  readonly customerLastSeenAt: Date | null;
}): Promise<void> {
  if (thread.unreadForCustomer > 0) {
    await markRead(thread.id, "CUSTOMER");
    return;
  }
  const seen = thread.customerLastSeenAt?.getTime() ?? 0;
  if (Date.now() - seen < PRESENCE_WRITE_EVERY_MS) return;
  await db.supportThread.update({
    where: { id: thread.id },
    data: { customerLastSeenAt: new Date() },
  });
}

/** When the customer last wrote in this thread. Read BEFORE posting the new message. */
export async function lastCustomerMessageAt(threadId: string): Promise<Date | null> {
  const row = await db.supportMessage.findFirst({
    where: { threadId, fromCustomer: true, deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  return row?.createdAt ?? null;
}

/** Re-derive the inbox preview after the newest message was edited or removed. */
export async function refreshThreadSummary(threadId: string): Promise<void> {
  const latest = await db.supportMessage.findFirst({
    where: { threadId, deletedAt: null, isSystem: false },
    orderBy: { createdAt: "desc" },
    select: { body: true, attachmentType: true, fromCustomer: true },
  });
  await db.supportThread.update({
    where: { id: threadId },
    data: {
      lastMessageText: latest ? previewLine(latest.body, latest.attachmentType) : null,
      lastSender: latest ? (latest.fromCustomer ? "CUSTOMER" : "ADMIN") : null,
    },
  });
}

/**
 * Delete whole conversations. The transcript is written to the AuditLog
 * first, so tidying the inbox never destroys the record of what was said; the
 * photos are removed from storage, because nobody can open them any more.
 */
export async function deleteThreads(ids: readonly string[], actorId: string): Promise<number> {
  const threads = await db.supportThread.findMany({
    where: { id: { in: [...ids] } },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (threads.length === 0) return 0;

  await db.auditLog.createMany({
    data: threads.map((thread) => ({
      actorId,
      action: "chat.delete",
      entity: "SupportThread",
      entityId: thread.id,
      metadata: {
        publicId: thread.publicId,
        displayName: thread.displayName,
        email: thread.email,
        createdAt: thread.createdAt.toISOString(),
        messages: thread.messages.map((m) => ({
          from: m.isSystem ? "SYSTEM" : m.fromCustomer ? "CUSTOMER" : "ADMIN",
          author: m.authorName,
          body: m.body,
          at: m.createdAt.toISOString(),
          attachment: m.attachmentName,
          removedAt: m.deletedAt?.toISOString() ?? null,
        })),
      },
    })),
  });

  const found = threads.map((t) => t.id);
  await db.supportThread.deleteMany({ where: { id: { in: found } } });
  for (const id of found) pingThread(id);

  const keys = threads.flatMap((t) =>
    t.messages.map((m) => m.attachmentKey).filter((k): k is string => Boolean(k)),
  );
  const results = await Promise.allSettled(keys.map((key) => deleteChatObject(key)));
  const failed = results.filter((r) => r.status === "rejected").length;
  if (failed > 0) console.warn(`[chat] ${failed} of ${keys.length} chat photo(s) not removed from storage`);
  return found.length;
}

/** A 2-letter US state code → its full name; anything else is returned as-is. */
function fullStateName(value: string | null | undefined): string | null {
  const v = value?.trim();
  if (!v) return null;
  if (/^[A-Za-z]{2}$/.test(v)) {
    const match = DELIVERY_STATES.find((s) => s.abbr === v.toUpperCase());
    if (match) return match.name;
  }
  return v;
}

export interface ChatCustomerDetails {
  readonly name: string | null;
  readonly email: string | null;
  readonly phone: string | null;
  readonly city: string | null;
  readonly state: string | null;
  readonly country: string | null;
  /** Whether a matching order exists — gates name and phone in the card. */
  readonly hasOrder: boolean;
}

/**
 * The person behind a thread, assembled for the admin header card.
 *
 * Only ever called on a FULL thread load (never the ?since= polls), because it
 * runs a couple of extra reads. Email and location always surface when known:
 * the email is the one stored on the thread, the location is the visitor's own
 * geo (recorded per chat cookie on the Visitor row). Name and phone are only
 * shown once the person has actually ordered — resolved from their latest order
 * by the email they gave — so until then the card promises the phone appears
 * after a first order rather than leaving an empty row. Matching an order on a
 * typed email is fine HERE: it only shows the team what they already handle, it
 * never grants access to the conversation (that is the chat cookie alone).
 */
export async function getChatCustomerDetails(thread: {
  readonly email: string | null;
  readonly visitorId: string | null;
}): Promise<ChatCustomerDetails> {
  const [visitor, order] = await Promise.all([
    thread.visitorId
      ? db.visitor.findUnique({
          where: { visitorId: thread.visitorId },
          select: { country: true, region: true, city: true },
        })
      : Promise.resolve(null),
    thread.email
      ? db.order.findFirst({
          where: { email: { equals: thread.email, mode: "insensitive" } },
          orderBy: { createdAt: "desc" },
          select: {
            shippingName: true,
            shippingCity: true,
            shippingState: true,
            shippingCountry: true,
            // The order itself stores no phone; the only one tied to a purchase
            // is the buyer's account, set only when they signed in.
            user: { select: { name: true, phone: true } },
          },
        })
      : Promise.resolve(null),
  ]);

  const hasOrder = Boolean(order);
  // Location is the visitor's own geo, with the order's shipping place as a
  // fallback for threads with no geo row (e.g. a contact-form thread).
  const city = visitor?.city ?? order?.shippingCity ?? null;
  const state = fullStateName(visitor?.region ?? order?.shippingState);
  const country = visitor?.country ?? order?.shippingCountry ?? null;

  return {
    name: hasOrder ? (order?.shippingName ?? order?.user?.name ?? null) : null,
    email: thread.email,
    phone: hasOrder ? (order?.user?.phone ?? null) : null,
    city,
    state,
    country,
    hasOrder,
  };
}

/**
 * The chat tables are created by hand (prisma/sql/chat-tables.sql). Until
 * they exist every chat query fails; the routes answer "unavailable" instead
 * of a 500, and the widget says so calmly.
 */
export function isChatUnavailable(error: unknown): boolean {
  const e = error as { code?: string; message?: string; cause?: unknown } | null;
  const text = `${e?.code ?? ""} ${e?.message ?? ""} ${String((e?.cause as { message?: string })?.message ?? "")}`;
  return /P2021|42P01|does not exist/i.test(text);
}
