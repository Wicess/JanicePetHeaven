/**
 * Exercises the reservation state machine end to end against the real
 * database, then cleans up after itself.
 *
 *   npx tsx scripts/verify-reservations.ts
 */
import { PrismaClient } from "@prisma/client";
import {
  buildInstructions,
  canTransition,
  generateReference,
  refundDeadlineFrom,
  reservationMoney,
  isConfirmedValue,
  DEFAULT_DEPOSIT_CENTS,
} from "../src/lib/reservations";
import { formatCurrency } from "../src/lib/utils";

const db = new PrismaClient();
let failures = 0;

function check(label: string, condition: boolean, detail = "") {
  if (condition) {
    console.log(`  PASS  ${label}`);
  } else {
    failures++;
    console.log(`  FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

async function main() {
  console.log("\nMoney arithmetic");
  const money = reservationMoney({
    puppyPriceCents: 340000,
    depositCents: DEFAULT_DEPOSIT_CENTS,
    deliveryCents: 45000,
  });
  check("total = price + delivery", money.totalCents === 385000);
  check("balance = total - deposit", money.balanceCents === 335000);
  check(
    "no negative balance when deposit exceeds total",
    reservationMoney({
      puppyPriceCents: 10000,
      depositCents: 50000,
      deliveryCents: 0,
    }).balanceCents === 0,
  );

  console.log("\nReference codes");
  const refs = new Set(Array.from({ length: 500 }, () => generateReference()));
  check("500 references are unique", refs.size === 500, `got ${refs.size}`);
  check(
    "alphabet excludes O/0/I/1",
    ![...refs].some((r) => /[OI01]/.test(r.replace(/^PH-/, ""))),
  );

  console.log("\nState machine");
  check("AWAITING_DETAILS -> DETAILS_SENT", canTransition("AWAITING_DETAILS", "DETAILS_SENT"));
  check("PROOF_SUBMITTED -> DEPOSIT_PAID", canTransition("PROOF_SUBMITTED", "DEPOSIT_PAID"));
  check("REJECTED loops back to DETAILS_SENT", canTransition("REJECTED", "DETAILS_SENT"));
  check("DEPOSIT_PAID cannot be re-confirmed", !canTransition("DEPOSIT_PAID", "DEPOSIT_PAID"));
  check("BALANCE_PAID is terminal", !canTransition("BALANCE_PAID", "CANCELLED"));
  check("cannot skip straight to BALANCE_PAID", !canTransition("DETAILS_SENT", "BALANCE_PAID"));
  check("only paid states count as value", isConfirmedValue("DEPOSIT_PAID") && !isConfirmedValue("DETAILS_SENT"));

  console.log("\nInstruction generation");
  const instructions = buildInstructions({
    rail: "BANK_TRANSFER",
    destination: "Acct 000123456789 · Routing 053000196",
    accountName: "PawHaven Kennels LLC",
    reference: "PH-ABC-DEF",
    puppyName: "Nova",
    money,
  });
  check("includes the reference", instructions.includes("PH-ABC-DEF"));
  check("includes the deposit figure", instructions.includes(formatCurrency(money.depositCents)));
  check("includes the balance figure", instructions.includes(formatCurrency(money.balanceCents)));
  check("includes the destination", instructions.includes("053000196"));
  check("is numbered", /^1\. /.test(instructions));
  check(
    "identical for identical inputs",
    instructions ===
      buildInstructions({
        rail: "BANK_TRANSFER",
        destination: "Acct 000123456789 · Routing 053000196",
        accountName: "PawHaven Kennels LLC",
        reference: "PH-ABC-DEF",
        puppyName: "Nova",
        money,
      }),
  );

  console.log("\nRefund window");
  const paidAt = new Date("2026-08-14T12:00:00Z");
  check(
    "closes 14 days after the deposit lands",
    refundDeadlineFrom(paidAt).toISOString().startsWith("2026-08-28"),
    refundDeadlineFrom(paidAt).toISOString(),
  );

  console.log("\nDatabase round-trip");
  const pet = await db.pet.findFirst({ where: { status: "AVAILABLE" } });
  if (!pet) {
    console.log("  SKIP  no AVAILABLE pet to test against");
  } else {
    const created = await db.reservation.create({
      data: {
        reference: generateReference(),
        petId: pet.id,
        buyerName: "Verification Buyer",
        buyerEmail: "verify@example.test",
        puppyPriceCents: pet.adoptionFeeCents,
        depositCents: DEFAULT_DEPOSIT_CENTS,
      },
    });
    check("creates in AWAITING_DETAILS", created.state === "AWAITING_DETAILS");
    check("snapshots the price", created.puppyPriceCents === pet.adoptionFeeCents);

    // The unique constraint is what stops a double-click creating two rows.
    let duplicateRejected = false;
    await db.reservation
      .create({
        data: {
          reference: created.reference,
          petId: pet.id,
          buyerName: "Duplicate",
          buyerEmail: "dupe@example.test",
          puppyPriceCents: 1,
          depositCents: 1,
        },
      })
      .catch(() => {
        duplicateRejected = true;
      });
    check("duplicate reference is rejected by the database", duplicateRejected);

    await db.reservation.delete({ where: { id: created.id } });
    check("cleaned up", (await db.reservation.count({ where: { id: created.id } })) === 0);
  }

  console.log(
    failures === 0
      ? "\nAll checks passed.\n"
      : `\n${failures} check(s) FAILED.\n`,
  );
  if (failures > 0) process.exitCode = 1;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
