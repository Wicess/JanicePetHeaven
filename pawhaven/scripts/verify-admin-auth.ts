/**
 * Verifies the parts of P1 that can be asserted outside a request context:
 * the permission matrix and password hashing.
 *
 * The login form itself, and the rate limiter, are NOT covered here — see the
 * notes printed at the end.
 *
 *   npx tsx scripts/verify-admin-auth.ts
 */
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { can, isAdminRole, ADMIN_ROLES } from "../src/lib/permissions";

const db = new PrismaClient();
let failures = 0;

function check(label: string, condition: boolean, detail = "") {
  if (condition) console.log(`  PASS  ${label}`);
  else {
    failures++;
    console.log(`  FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

async function main() {
  console.log("\nAdmin role set");
  check("ADMIN and STAFF reach the panel", isAdminRole("ADMIN") && isAdminRole("STAFF"));
  check("ADOPTER cannot", !isAdminRole("ADOPTER"));
  check("FOSTER cannot", !isAdminRole("FOSTER"));
  check("VOLUNTEER cannot", !isAdminRole("VOLUNTEER"));
  check("null cannot", !isAdminRole(null));
  check("exactly two admin roles", ADMIN_ROLES.length === 2, ADMIN_ROLES.join(","));

  console.log("\nSTAFF is genuinely narrower than ADMIN");
  check("STAFF may edit puppies", can("STAFF", "entity:write"));
  check("STAFF may work leads", can("STAFF", "transaction:write"));
  check("STAFF may NOT delete", !can("STAFF", "entity:delete"));
  check("STAFF may NOT confirm money", !can("STAFF", "settlement:confirm"));
  check("STAFF may NOT write config", !can("STAFF", "config:write"));
  check("STAFF may NOT change roles", !can("STAFF", "role:write"));
  check("STAFF may NOT read the audit log", !can("STAFF", "audit:read"));
  check("STAFF may NOT delete content", !can("STAFF", "content:delete"));

  console.log("\nADMIN holds everything");
  for (const p of [
    "entity:delete",
    "settlement:confirm",
    "config:write",
    "role:write",
    "audit:read",
    "content:delete",
  ] as const) {
    check(`ADMIN has ${p}`, can("ADMIN", p));
  }

  console.log("\nNon-admin roles hold nothing");
  check("ADOPTER has no read", !can("ADOPTER", "entity:read"));
  check("VOLUNTEER cannot settle", !can("VOLUNTEER", "settlement:confirm"));

  console.log("\nPassword hashing");
  const hash = await bcrypt.hash("a-long-enough-passphrase", 12);
  check("hash is bcrypt cost 12", hash.startsWith("$2"), hash.slice(0, 7));
  check("cost factor is 12", hash.split("$")[2] === "12", hash.split("$")[2]);
  check("correct password verifies", await bcrypt.compare("a-long-enough-passphrase", hash));
  check("wrong password rejected", !(await bcrypt.compare("wrong", hash)));
  check("plaintext is not recoverable from the hash", !hash.includes("passphrase"));

  console.log("\nStored credentials");
  const admins = await db.user.findMany({
    where: { role: { in: ["ADMIN", "STAFF"] } },
    select: { email: true, role: true, passwordHash: true },
  });
  check("at least one operator exists", admins.length > 0);
  const withPassword = admins.filter((a) => a.passwordHash);
  check(
    "every stored hash is bcrypt, none plaintext",
    withPassword.every((a) => a.passwordHash!.startsWith("$2")),
  );
  for (const a of admins) {
    console.log(
      `        ${a.email} (${a.role}) — ${a.passwordHash ? "password set" : "NO PASSWORD, cannot log in"}`,
    );
  }

  console.log(
    failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`,
  );
  console.log(
    [
      "",
      "NOT covered by this script:",
      "  - The login form round-trip (needs a browser; server actions are not curl-able).",
      "  - Brute-force limits. checkRateLimit degrades OPEN when Upstash is",
      "    unconfigured, and UPSTASH_REDIS_REST_URL is not set here, so the",
      "    8/IP and 5/email limits are inert in this environment by design.",
      "",
    ].join("\n"),
  );
  if (failures > 0) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
