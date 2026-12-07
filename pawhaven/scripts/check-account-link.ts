/**
 * Read-only self-test for the "access your account" magic link, the piece
 * cross-device chat depends on. It exercises the REAL lib/order-login.ts
 * (mint + verify) against a throwaway secret — it never touches the database
 * or the network, so it is safe to run anywhere and pollutes nothing.
 *
 *   npx tsx scripts/check-account-link.ts
 */
import { createHmac } from "node:crypto";

let pass = 0;
let fail = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) {
    pass++;
    console.log(`  ✓ ${name}`);
  } else {
    fail++;
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

async function main() {
  // ── 1. With a secret set: the real round-trip ────────────────────────────
  const SECRET = "test-secret-" + "x".repeat(40);
  process.env.ACCOUNT_LINK_SECRET = SECRET;
  process.env.NEXT_PUBLIC_SITE_URL = "https://janicepetheaven.com";

  // Import AFTER env is set; the module reads the secret lazily at call time.
  const { accountAccessUrl, verifyAccountAccessToken } = await import("@/lib/order-login");

  const email = "Buyer@Example.com";
  const url = accountAccessUrl(email, "/orders/JPH-TEST-0001");
  console.log("\nMinted link:\n  " + url + "\n");

  check("link points at /account/access with a token", /\/account\/access\?token=/.test(url));
  check("redirectTo is preserved", /redirectTo=%2Forders%2FJPH-TEST-0001/.test(url));

  const token = decodeURIComponent(new URL(url).searchParams.get("token") ?? "");
  const v = verifyAccountAccessToken(token);
  check("token verifies", v.ok === true);
  check("verified email is lowercased + correct", v.ok && v.email === "buyer@example.com",
    v.ok ? v.email : "not ok");

  // ── 2. Tampering is rejected ─────────────────────────────────────────────
  const sig = token.split(".")[1];
  const flippedBody = Buffer.from("attacker@evil.com|" + (Date.now() + 1_000_000)).toString("base64url");
  check("re-pointing the email (wrong signature) is rejected",
    verifyAccountAccessToken(`${flippedBody}.${sig}`).ok === false);
  check("a garbage token is rejected", verifyAccountAccessToken("nonsense").ok === false);

  // ── 3. Expiry is enforced ────────────────────────────────────────────────
  // Craft a correctly-signed but already-expired token with the same secret.
  const expiredPayload = `buyer@example.com|${Date.now() - 1000}`;
  const expiredSig = createHmac("sha256", SECRET).update(expiredPayload).digest("base64url");
  const expiredToken = `${Buffer.from(expiredPayload).toString("base64url")}.${expiredSig}`;
  check("an expired (but well-signed) token is rejected",
    verifyAccountAccessToken(expiredToken).ok === false);

  // ── 4. No secret: graceful fallback, no broken links ─────────────────────
  delete process.env.ACCOUNT_LINK_SECRET;
  const fallback = accountAccessUrl(email, "/account");
  check("without a secret, link falls back to prefilled /sign-in",
    fallback.includes("/sign-in?email=buyer%40example.com"));
  check("without a secret, verify fails closed",
    verifyAccountAccessToken(token).ok === false);

  console.log(`\n${fail === 0 ? "ALL GOOD" : "FAILURES"} — ${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
