/**
 * Dumps every table to a single JSON file so a wipe is recoverable.
 * Usage: npx tsx scripts/backup-db.ts <outfile.json>
 *
 * pg_dump is not usable here — the local client is v14 against a v17 Neon
 * server — so this goes through Prisma instead.
 */
import { PrismaClient } from "@prisma/client";
import { writeFileSync } from "node:fs";

const db = new PrismaClient();

const MODELS = [
  "user", "session", "pet", "petMedia", "medicalRecord", "vaccinationRecord",
  "application", "adoptionContract", "meetGreet", "postAdoptionCheckIn",
  "fosterProfile", "fosterAssignment", "volunteer", "volunteerShift",
  "savedPet", "savedSearch", "donation", "product", "productCategory",
  "productVariant", "cart", "cartItem", "order", "orderItem", "blogPost",
  "blogCategory", "event", "eventRsvp", "subscriber", "contactMessage",
  "puppyEnquiry", "auditLog",
] as const;

async function main() {
  const out: Record<string, unknown[]> = {};
  const client = db as unknown as Record<
    string,
    { findMany?: () => Promise<unknown[]> }
  >;

  for (const m of MODELS) {
    if (!client[m]?.findMany) {
      console.warn(`skip ${m} — not on client`);
      continue;
    }
    const rows = await client[m].findMany!();
    out[m] = rows;
    if (rows.length) console.log(`${m}: ${rows.length}`);
  }

  const path = process.argv[2] ?? "backup.json";
  writeFileSync(path, JSON.stringify(out, null, 2));
  console.log(`\nWrote ${path}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
