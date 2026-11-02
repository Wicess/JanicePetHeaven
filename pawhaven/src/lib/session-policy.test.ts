/**
 * Operator sessions stay signed in while used. Run with
 * `npx tsx --test src/lib/session-policy.test.ts` (node:test, no framework).
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ADMIN_SESSION_DAYS,
  ADMIN_SESSION_MS,
  CUSTOMER_SESSION_DAYS,
  adminSessionRenewalDue,
  sessionCookieOptions,
} from "./session-policy";

const DAY = 24 * 60 * 60 * 1000;

test("operator sessions last 90 days; customers keep 30", () => {
  assert.equal(ADMIN_SESSION_DAYS, 90);
  assert.equal(ADMIN_SESSION_MS, 90 * DAY);
  assert.equal(CUSTOMER_SESSION_DAYS, 30);
});

test("the cookie is Lax, so a notification tap from another app carries it", () => {
  const options = sessionCookieOptions(90 * 24 * 60 * 60);
  assert.equal(options.sameSite, "lax");
  assert.equal(options.httpOnly, true);
  assert.equal(options.maxAge, 7_776_000);
});

test("renews a live session more than a day old, including a fresh 30-day one", () => {
  assert.equal(adminSessionRenewalDue(new Date(Date.now() + 88 * DAY)), true);
  assert.equal(adminSessionRenewalDue(new Date(Date.now() + 30 * DAY)), true);
});

test("leaves a session renewed today alone, and never revives an expired one", () => {
  assert.equal(adminSessionRenewalDue(new Date(Date.now() + 90 * DAY - 60_000)), false);
  assert.equal(adminSessionRenewalDue(new Date(Date.now() - 1)), false);
});
