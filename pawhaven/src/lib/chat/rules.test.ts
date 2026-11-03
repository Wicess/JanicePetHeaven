/**
 * The chat's pure rules. Run with `npm test` (node:test through tsx — no test
 * framework dependency). Nothing here touches a database, a cookie or ntfy.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cleanBody,
  customerVisibleReceipt,
  deriveDisplayName,
  isRecent,
  maskEmail,
  MAX_BODY,
  newPublicId,
  previewLine,
  REALERT_AFTER_MS,
  redactContact,
  shouldAlertOperator,
} from "./rules";
import { normaliseIp } from "./client-ip";
import { forAdmin, forCustomer, type StoredMessage } from "./serialize";

test("publicId is PB- and five unambiguous characters", () => {
  for (let i = 0; i < 200; i++) assert.match(newPublicId(), /^PB-[23456789ABCDEFGHJKMNPQRSTVWXYZ]{5}$/);
});

test("display name prefers a name, then the email, then the handle", () => {
  assert.equal(deriveDisplayName({ name: "  Jane Doe ", email: "x@y.com" }), "Jane Doe");
  assert.equal(deriveDisplayName({ email: "james.okafor92@gmail.com" }), "James Okafor");
  assert.equal(deriveDisplayName({ email: "j7@gmail.com" }), "j7");
  assert.equal(deriveDisplayName({ publicId: "PB-ABCDE" }), "PB-ABCDE");
  assert.equal(deriveDisplayName({}), "Visitor");
});

test("cleanBody trims, strips control characters and caps length", () => {
  assert.equal(cleanBody("  hi\u0007 there\r\n "), "hi there");
  assert.equal(cleanBody("   "), null);
  assert.equal(cleanBody(42), null);
  assert.equal(cleanBody("a\tb\nc"), "a\tb\nc");
  assert.equal(cleanBody("x".repeat(MAX_BODY + 10))?.length, MAX_BODY);
});

test("isRecent", () => {
  const now = Date.parse("2026-11-02T12:00:00Z");
  assert.equal(isRecent(new Date(now - 1000), 5000, now), true);
  assert.equal(isRecent(new Date(now - 6000), 5000, now), false);
  assert.equal(isRecent(null, 5000, now), false);
  assert.equal(isRecent("not a date", 5000, now), false);
});

test("a customer sees one tick only", () => {
  assert.equal(customerVisibleReceipt({ deliveredAt: null }), "sent");
  assert.equal(customerVisibleReceipt({ deliveredAt: new Date() }), "delivered");
});

test("preview line", () => {
  assert.equal(previewLine("  hello  "), "hello");
  assert.equal(previewLine("", "image/webp"), "Photo attached");
  assert.equal(previewLine(""), "");
});

test("alert rule: photos always, text once per burst, again after 5 quiet minutes", () => {
  const now = 10_000_000;
  const recent = new Date(now - 60_000);
  const old = new Date(now - REALERT_AFTER_MS);
  assert.equal(shouldAlertOperator({ hasAttachment: true, wasWaiting: true, previousCustomerAt: recent, now }), true);
  assert.equal(shouldAlertOperator({ hasAttachment: false, wasWaiting: false, previousCustomerAt: recent, now }), true);
  assert.equal(shouldAlertOperator({ hasAttachment: false, wasWaiting: true, previousCustomerAt: recent, now }), false);
  assert.equal(shouldAlertOperator({ hasAttachment: false, wasWaiting: true, previousCustomerAt: old, now }), true);
  assert.equal(shouldAlertOperator({ hasAttachment: false, wasWaiting: true, previousCustomerAt: null, now }), true);
});

test("alerts never carry an email address or a phone number", () => {
  assert.equal(
    redactContact("Call me on (704) 555-0188 or +1 704 555 0188, or mail jane.doe@gmail.com"),
    "Call me on [number] or [number], or mail [email]",
  );
  assert.equal(redactContact("Is Bella still available? She is 9 weeks"), "Is Bella still available? She is 9 weeks");
  assert.equal(maskEmail("jane.doe@gmail.com"), "j***@gmail.com");
});

test("IP addresses compare in one spelling", () => {
  assert.equal(normaliseIp("2001:DB8:0:0::1"), "2001:db8::1");
  assert.equal(normaliseIp("::ffff:1.2.3.4"), "1.2.3.4");
  assert.equal(normaliseIp("[::1]"), "::1");
  assert.equal(normaliseIp("01.2.3.4"), null);
  assert.equal(normaliseIp("nope"), null);
});

const stored: StoredMessage = {
  id: "m1",
  fromCustomer: false,
  isSystem: false,
  body: "Hello",
  authorName: "Kim",
  createdAt: new Date("2026-11-02T12:00:00Z"),
  deliveredAt: new Date("2026-11-02T12:00:05Z"),
  readAt: new Date("2026-11-02T12:01:00Z"),
  attachmentKey: "private/chat/t/abc.webp",
  attachmentType: "image/webp",
  attachmentName: "dog.webp",
  editedAt: null,
  deletedAt: null,
};

test("the customer shape has no read time and no storage key", () => {
  const out = forCustomer(stored) as unknown as Record<string, unknown>;
  assert.equal("readAt" in out, false);
  assert.equal(JSON.stringify(out).includes("private/chat"), false);
  assert.equal(out.receipt, "delivered");
  assert.equal(out.sender, "ADMIN");
});

test("the team sees both ticks; a removed message keeps no content on either side", () => {
  assert.equal(forAdmin(stored).readAt, "2026-11-02T12:01:00.000Z");
  const removed = { ...stored, deletedAt: new Date() };
  assert.equal(forCustomer(removed).body, "");
  assert.equal(forCustomer(removed).attachment, null);
  assert.equal(forAdmin(removed).body, "");
});
