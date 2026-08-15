"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { Prisma, ReservationState } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { sendEmail } from "@/lib/email";
import { KENNEL } from "@/lib/kennel";
import { formatCurrency } from "@/lib/utils";
import {
  buildInstructions,
  canTransition,
  DEPOSIT_RAILS,
  refundDeadlineFrom,
  reservationMoney,
  RESERVATION_STATE_LABEL,
} from "@/lib/reservations";

export type ReservationActionResult =
  | { ok: true; state: ReservationState; message: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------

const postDetails = z.object({
  action: z.literal("post-details"),
  reservationId: z.string().min(1),
  rail: z.enum(["BANK_TRANSFER", "ZELLE", "CHECK", "CASH_ON_COLLECTION"]),
  // The single value the operator types. Everything else is derived.
  destination: z.string().trim().min(3, "Enter where the deposit should go"),
  accountName: z.string().trim().optional(),
});

const markDepositPaid = z.object({
  action: z.literal("mark-deposit-paid"),
  reservationId: z.string().min(1),
  paymentReference: z.string().trim().optional(),
});

const reject = z.object({
  action: z.literal("reject"),
  reservationId: z.string().min(1),
  reason: z.string().trim().min(3, "Tell the buyer what to fix"),
});

const markBalancePaid = z.object({
  action: z.literal("mark-balance-paid"),
  reservationId: z.string().min(1),
});

const close = z.object({
  action: z.enum(["cancel", "refund"]),
  reservationId: z.string().min(1),
  reason: z.string().trim().optional(),
});

const schema = z.discriminatedUnion("action", [
  postDetails,
  markDepositPaid,
  reject,
  markBalancePaid,
  close,
]);

export type ReservationActionInput = z.infer<typeof schema>;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".");
    if (!out[path]) out[path] = issue.message;
  }
  return out;
}

/**
 * Neon sleeps. A cold start surfaces as a connect error mid-write, and "HTTP
 * 500" tells an operator nothing they can act on — so translate it into the
 * one instruction that actually resolves it.
 */
function translateDbError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (/timeout|ECONNRESET|terminating connection|Closed|fetch failed/i.test(message)) {
    return "The database was waking up and the change did not save. Please click again.";
  }
  if (/Unique constraint/i.test(message)) {
    return "That reference is already in use. Reload the page and try again.";
  }
  return "Something went wrong saving that. Nothing was changed — please try again.";
}

function revalidate(reservationId: string, petSlug: string | null) {
  revalidatePath("/admin/reservations");
  revalidatePath(`/admin/reservations/${reservationId}`);
  revalidatePath("/admin");
  revalidatePath("/adopt");
  if (petSlug) revalidatePath(`/adopt/${petSlug}`);
}

async function audit(
  actorId: string,
  action: string,
  reservationId: string,
  metadata: Prisma.InputJsonValue,
) {
  await db.auditLog
    .create({
      data: {
        actorId,
        action,
        entity: "Reservation",
        entityId: reservationId,
        metadata,
      },
    })
    .catch((err) => console.error("[reservations] audit write failed", err));
}

// ---------------------------------------------------------------------------
// The action
// ---------------------------------------------------------------------------

export async function reservationAction(
  input: ReservationActionInput,
): Promise<ReservationActionResult> {
  // Guard first, always — before validation, before any read.
  const admin = await requireAdmin();

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }
  const data = parsed.data;

  const reservation = await db.reservation.findUnique({
    where: { id: data.reservationId },
    include: { pet: { select: { id: true, name: true, slug: true } } },
  });
  if (!reservation) {
    return { ok: false, error: "That reservation no longer exists." };
  }

  const money = reservationMoney({
    puppyPriceCents: reservation.puppyPriceCents,
    depositCents: reservation.depositCents,
    deliveryCents: reservation.deliveryCents,
  });

  try {
    switch (data.action) {
      // ---------------------------------------------------------------
      case "post-details": {
        // Re-sending is legitimate — the operator may correct a typo or the
        // buyer may lose the email — so DETAILS_SENT is allowed as a source.
        const legal: ReservationState[] = [
          "AWAITING_DETAILS",
          "DETAILS_SENT",
          "REJECTED",
        ];
        if (!legal.includes(reservation.state)) {
          return {
            ok: false,
            error: `Payment details cannot be sent while this reservation is "${RESERVATION_STATE_LABEL[reservation.state]}".`,
          };
        }

        const railConfig = DEPOSIT_RAILS[data.rail];
        const accountName = data.accountName?.trim() || railConfig.accountName;
        const instructions = buildInstructions({
          rail: data.rail,
          destination: data.destination,
          accountName,
          reference: reservation.reference,
          puppyName: reservation.pet.name,
          money,
        });

        await db.reservation.update({
          where: { id: reservation.id },
          data: {
            state: "DETAILS_SENT",
            rail: data.rail,
            accountName,
            destination: data.destination,
            instructions,
            detailsSentAt: new Date(),
            // Clearing the rejection keeps a re-send from showing the buyer a
            // stale "we rejected your proof" banner alongside fresh details.
            rejectedAt: null,
            rejectionReason: null,
          },
        });

        await audit(admin.id, "reservation.details_sent", reservation.id, {
          rail: data.rail,
          reference: reservation.reference,
        });

        // Email failure must not fail the request — the state change already
        // succeeded and the operator can resend from the panel.
        const emailed = await sendDetailsEmail({
          to: reservation.buyerEmail,
          buyerName: reservation.buyerName,
          puppyName: reservation.pet.name,
          reference: reservation.reference,
          railLabel: railConfig.label,
          accountName,
          destination: data.destination,
          instructions,
          money,
        }).catch((err) => {
          console.error("[reservations] details email threw", err);
          return { sent: false as const };
        });

        revalidate(reservation.id, reservation.pet.slug);
        return {
          ok: true,
          state: "DETAILS_SENT",
          message: emailed.sent
            ? `Payment details emailed to ${reservation.buyerEmail}.`
            : `Details saved, but the email did not send. Copy the instructions to the buyer by hand.`,
        };
      }

      // ---------------------------------------------------------------
      case "mark-deposit-paid": {
        // Confirming money is ADMIN-only. STAFF can run the rest of the
        // pipeline but cannot declare that funds landed.
        if (!can(admin.role, "settlement:confirm")) {
          return {
            ok: false,
            error:
              "Only an admin can confirm a deposit. Ask an admin to check the bank and confirm.",
          };
        }
        if (!canTransition(reservation.state, "DEPOSIT_PAID")) {
          return {
            ok: false,
            error:
              reservation.state === "DEPOSIT_PAID"
                ? "This deposit is already confirmed."
                : `A deposit cannot be confirmed from "${RESERVATION_STATE_LABEL[reservation.state]}".`,
          };
        }

        const paidAt = new Date();
        const refundDeadlineAt = refundDeadlineFrom(paidAt);

        // Settlement state, the money record, and the puppy's own lifecycle
        // move together or not at all — a confirmed deposit with a puppy still
        // showing AVAILABLE is how two families get sold the same dog.
        await db.$transaction([
          db.reservation.update({
            where: { id: reservation.id },
            data: {
              state: "DEPOSIT_PAID",
              depositPaidAt: paidAt,
              refundDeadlineAt,
              confirmedById: admin.id,
              paymentReference:
                data.paymentReference?.trim() || reservation.paymentReference,
              proofSubmittedAt: reservation.proofSubmittedAt ?? paidAt,
            },
          }),
          db.pet.update({
            where: { id: reservation.pet.id },
            data: { status: "PENDING", holdUntil: refundDeadlineAt },
          }),
        ]);

        await audit(admin.id, "reservation.deposit_confirmed", reservation.id, {
          depositCents: reservation.depositCents,
          petId: reservation.pet.id,
          reference: reservation.reference,
        });

        revalidate(reservation.id, reservation.pet.slug);
        return {
          ok: true,
          state: "DEPOSIT_PAID",
          message: `Deposit confirmed. ${reservation.pet.name} is on hold and the refund window closes ${refundDeadlineAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}.`,
        };
      }

      // ---------------------------------------------------------------
      case "reject": {
        if (!canTransition(reservation.state, "REJECTED")) {
          return {
            ok: false,
            error: `Nothing to reject while this reservation is "${RESERVATION_STATE_LABEL[reservation.state]}".`,
          };
        }

        // Prior details are preserved deliberately: the buyer re-submits
        // against the same instructions, so wiping them would force the
        // operator to re-type a destination they already got right.
        await db.reservation.update({
          where: { id: reservation.id },
          data: {
            state: "REJECTED",
            rejectedAt: new Date(),
            rejectionReason: data.reason,
          },
        });

        await audit(admin.id, "reservation.proof_rejected", reservation.id, {
          reason: data.reason,
        });

        await sendRejectionEmail({
          to: reservation.buyerEmail,
          buyerName: reservation.buyerName,
          puppyName: reservation.pet.name,
          reference: reservation.reference,
          reason: data.reason,
          instructions: reservation.instructions,
        }).catch((err) =>
          console.error("[reservations] rejection email threw", err),
        );

        revalidate(reservation.id, reservation.pet.slug);
        return {
          ok: true,
          state: "REJECTED",
          message: "Marked as not matching. The buyer can re-submit.",
        };
      }

      // ---------------------------------------------------------------
      case "mark-balance-paid": {
        if (!can(admin.role, "settlement:confirm")) {
          return {
            ok: false,
            error: "Only an admin can confirm the balance.",
          };
        }
        if (!canTransition(reservation.state, "BALANCE_PAID")) {
          return {
            ok: false,
            error: `The balance cannot be confirmed from "${RESERVATION_STATE_LABEL[reservation.state]}".`,
          };
        }

        await db.$transaction([
          db.reservation.update({
            where: { id: reservation.id },
            data: { state: "BALANCE_PAID", balancePaidAt: new Date() },
          }),
          db.pet.update({
            where: { id: reservation.pet.id },
            data: { status: "ADOPTED", holdUntil: null },
          }),
        ]);

        await audit(admin.id, "reservation.balance_confirmed", reservation.id, {
          balanceCents: money.balanceCents,
        });

        revalidate(reservation.id, reservation.pet.slug);
        return {
          ok: true,
          state: "BALANCE_PAID",
          message: `Paid in full. ${reservation.pet.name} is marked as gone home.`,
        };
      }

      // ---------------------------------------------------------------
      case "cancel":
      case "refund": {
        const target: ReservationState =
          data.action === "refund" ? "REFUNDED" : "CANCELLED";

        if (target === "REFUNDED" && !can(admin.role, "settlement:confirm")) {
          return { ok: false, error: "Only an admin can record a refund." };
        }
        if (!canTransition(reservation.state, target)) {
          return {
            ok: false,
            error: `Cannot ${data.action} from "${RESERVATION_STATE_LABEL[reservation.state]}".`,
          };
        }

        // Releasing the puppy is the point of both actions — a cancelled
        // reservation that leaves a dog PENDING takes it off the market for
        // nobody.
        await db.$transaction([
          db.reservation.update({
            where: { id: reservation.id },
            data: {
              state: target,
              cancelledAt: target === "CANCELLED" ? new Date() : undefined,
              refundedAt: target === "REFUNDED" ? new Date() : undefined,
              notes: data.reason
                ? [reservation.notes, data.reason].filter(Boolean).join("\n\n")
                : reservation.notes,
            },
          }),
          db.pet.update({
            where: { id: reservation.pet.id },
            data: { status: "AVAILABLE", holdUntil: null },
          }),
        ]);

        await audit(admin.id, `reservation.${data.action}`, reservation.id, {
          reason: data.reason ?? null,
        });

        revalidate(reservation.id, reservation.pet.slug);
        return {
          ok: true,
          state: target,
          message: `${RESERVATION_STATE_LABEL[target]}. ${reservation.pet.name} is back on the available list.`,
        };
      }
    }
  } catch (err) {
    console.error("[reservations] action failed", err);
    return { ok: false, error: translateDbError(err) };
  }
}

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendDetailsEmail(input: {
  to: string;
  buyerName: string;
  puppyName: string;
  reference: string;
  railLabel: string;
  accountName: string;
  destination: string;
  instructions: string;
  money: ReturnType<typeof reservationMoney>;
}) {
  const { money } = input;

  // One clearly-labelled line per figure. If delivery is not being taken there
  // is no line for it, rather than a $0 row that invites a question.
  const lines = [
    ["Puppy", formatCurrency(money.puppyPriceCents)],
    ...(money.deliveryCents > 0
      ? [["Ground delivery", formatCurrency(money.deliveryCents)] as const]
      : []),
    ["Total", formatCurrency(money.totalCents)],
    ["Deposit due now", formatCurrency(money.depositCents)],
    ["Balance at collection", formatCurrency(money.balanceCents)],
  ];

  const text = [
    `Hello ${input.buyerName},`,
    ``,
    `Here is how to place your deposit on ${input.puppyName}.`,
    ``,
    `Your reference: ${input.reference}`,
    `Method: ${input.railLabel}`,
    `Account name: ${input.accountName}`,
    `Send to: ${input.destination}`,
    ``,
    ...lines.map(([k, v]) => `${k}: ${v}`),
    ``,
    input.instructions,
    ``,
    `Questions: reply to this email or call ${KENNEL.phone}.`,
    `${KENNEL.legalName}`,
  ].join("\n");

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;color:#11110F">
      <p>Hello ${escapeHtml(input.buyerName)},</p>
      <p>Here is how to place your deposit on <strong>${escapeHtml(input.puppyName)}</strong>.</p>
      <table style="border-collapse:collapse;margin:20px 0;width:100%">
        <tr><td style="padding:6px 0;color:#5C5A53">Your reference</td><td style="padding:6px 0;text-align:right"><strong>${escapeHtml(input.reference)}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#5C5A53">Method</td><td style="padding:6px 0;text-align:right">${escapeHtml(input.railLabel)}</td></tr>
        <tr><td style="padding:6px 0;color:#5C5A53">Account name</td><td style="padding:6px 0;text-align:right">${escapeHtml(input.accountName)}</td></tr>
        <tr><td style="padding:6px 0;color:#5C5A53">Send to</td><td style="padding:6px 0;text-align:right"><strong>${escapeHtml(input.destination)}</strong></td></tr>
      </table>
      <table style="border-collapse:collapse;margin:20px 0;width:100%;border-top:1px solid #E8DCC9">
        ${lines
          .map(
            ([k, v]) =>
              `<tr><td style="padding:6px 0;color:#5C5A53">${escapeHtml(String(k))}</td><td style="padding:6px 0;text-align:right">${escapeHtml(String(v))}</td></tr>`,
          )
          .join("")}
      </table>
      <ol style="line-height:1.7;padding-left:18px">
        ${input.instructions
          .split("\n")
          .map((l) => l.replace(/^\d+\.\s*/, ""))
          .filter(Boolean)
          .map((l) => `<li>${escapeHtml(l)}</li>`)
          .join("")}
      </ol>
      <p style="color:#5C5A53;font-size:14px">Questions: reply to this email or call ${escapeHtml(KENNEL.phone)}.</p>
      <p style="color:#5C5A53;font-size:14px">${escapeHtml(KENNEL.legalName)}</p>
    </div>
  `;

  return sendEmail({
    to: input.to,
    subject: `Deposit details for ${input.puppyName} · ${input.reference}`,
    html,
    text,
    replyTo: KENNEL.inboxEmail,
  });
}

async function sendRejectionEmail(input: {
  to: string;
  buyerName: string;
  puppyName: string;
  reference: string;
  reason: string;
  instructions: string | null;
}) {
  const text = [
    `Hello ${input.buyerName},`,
    ``,
    `We could not match a payment for ${input.puppyName} (${input.reference}) yet.`,
    ``,
    input.reason,
    ``,
    input.instructions
      ? `The original instructions are unchanged:\n\n${input.instructions}`
      : "",
    ``,
    `Reply to this email with the transfer reference and we will look again.`,
    `${KENNEL.legalName}`,
  ]
    .filter(Boolean)
    .join("\n");

  return sendEmail({
    to: input.to,
    subject: `We could not match your payment · ${input.reference}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:560px;color:#11110F">
      <p>Hello ${escapeHtml(input.buyerName)},</p>
      <p>We could not match a payment for <strong>${escapeHtml(input.puppyName)}</strong> (${escapeHtml(input.reference)}) yet.</p>
      <p>${escapeHtml(input.reason)}</p>
      ${input.instructions ? `<p style="color:#5C5A53;font-size:14px">The original instructions are unchanged.</p><pre style="white-space:pre-wrap;font-family:inherit;background:#FAF7F2;padding:14px;border-radius:12px">${escapeHtml(input.instructions)}</pre>` : ""}
      <p>Reply to this email with the transfer reference and we will look again.</p>
      <p style="color:#5C5A53;font-size:14px">${escapeHtml(KENNEL.legalName)}</p>
    </div>`,
    text,
    replyTo: KENNEL.inboxEmail,
  });
}
