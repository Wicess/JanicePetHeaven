"use server";

import { dueNowFor } from "@/lib/pricing";
import { stampMilestoneByEmail } from "@/lib/analytics/visitor";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import {
  CLOSED_STATES,
  generateReference,
} from "@/lib/reservations";

/**
 * Marks an enquiry as followed up, or puts it back in the queue.
 *
 * Deliberately a toggle rather than a one-way "archive": the common mistake is
 * ticking the wrong row, and a lead that silently disappears is exactly the
 * failure this table exists to prevent.
 */
export async function setEnquiryHandled(id: string, handled: boolean) {
  const admin = await requireAdmin();

  await db.puppyEnquiry.update({ where: { id }, data: { handled } });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: handled ? "enquiry.handled" : "enquiry.reopened",
      entity: "PuppyEnquiry",
      entityId: id,
    },
  });

  revalidatePath("/admin/enquiries");
  return { ok: true };
}

export type StartReservationResult =
  | { ok: true; reservationId: string; existing: boolean }
  | { ok: false; error: string };

/**
 * Opens a reservation against the puppy this lead enquired about.
 *
 * Idempotent by design: if this enquiry already has a live reservation we
 * return that one instead of creating a second. Two open reservations on one
 * puppy is how two families end up believing they have the same dog, so the
 * duplicate has to be impossible from the button rather than merely unlikely.
 */
export async function startReservationFromEnquiry(
  enquiryId: string,
): Promise<StartReservationResult> {
  const admin = await requireAdmin();

  const enquiry = await db.puppyEnquiry.findUnique({
    where: { id: enquiryId },
    include: {
      pet: { select: { id: true, name: true, slug: true, adoptionFeeCents: true } },
    },
  });
  if (!enquiry) return { ok: false, error: "That enquiry no longer exists." };

  const live = await db.reservation.findFirst({
    where: {
      enquiryId: enquiry.id,
      state: { notIn: CLOSED_STATES },
    },
    select: { id: true },
  });
  if (live) return { ok: true, reservationId: live.id, existing: true };

  // Check-then-create in one SERIALIZABLE transaction: two admins (or two
  // clicks) opening reservations on the same puppy at the same moment would
  // both pass a check made outside it.
  let reservation: { id: string; reference: string };
  try {
    const result = await db.$transaction(
      async (tx) => {
        const pet = await tx.pet.findUnique({
          where: { id: enquiry.pet.id },
          select: { status: true },
        });
        if (pet?.status !== "AVAILABLE") {
          return {
            error: `${enquiry.pet.name} is no longer available, so a reservation cannot be opened.`,
          };
        }
        const competing = await tx.reservation.findFirst({
          where: { petId: enquiry.pet.id, state: { notIn: CLOSED_STATES } },
          select: { reference: true, buyerName: true },
        });
        if (competing) {
          return {
            error: `${enquiry.pet.name} already has a live reservation (${competing.reference}, ${competing.buyerName}). Close that one first if it has fallen through.`,
          };
        }
        const created = await tx.reservation.create({
          data: {
            reference: generateReference(),
            petId: enquiry.pet.id,
            enquiryId: enquiry.id,
            // Snapshotted, not joined — a later price edit must not restate
            // what this buyer was quoted.
            buyerName: enquiry.fullName,
            buyerEmail: enquiry.email,
            buyerPhone: enquiry.phone,
            puppyPriceCents: enquiry.pet.adoptionFeeCents,
            // The buyer's own choice on the request form: 30% now, or all of it.
            paymentPlan: enquiry.paymentPlan,
            depositCents: dueNowFor(enquiry.paymentPlan, enquiry.pet.adoptionFeeCents),
            deliveryCents: 0,
          },
          select: { id: true, reference: true },
        });
        return { created };
      },
      { isolationLevel: "Serializable" },
    );
    if ("error" in result) return { ok: false, error: result.error as string };
    reservation = result.created;
  } catch (err) {
    console.error("[enquiries] start reservation failed", err);
    return {
      ok: false,
      error:
        "Could not open the reservation — someone may have just reserved this puppy. Refresh and try again.",
    };
  }

  try {
    await db.auditLog.create({
      data: {
        actorId: admin.id,
        action: "reservation.opened",
        entity: "Reservation",
        entityId: reservation.id,
        metadata: { enquiryId: enquiry.id, petId: enquiry.pet.id },
      },
    });

    // Opening a reservation is following the lead up.
    await db.puppyEnquiry.update({
      where: { id: enquiry.id },
      data: { handled: true },
    });

    revalidatePath("/admin/enquiries");
    revalidatePath("/admin/reservations");
  } catch (err) {
    // The reservation exists; a failed audit/bookkeeping write must not
    // report failure and tempt the admin into opening a second one.
    console.error("[enquiries] post-reservation bookkeeping failed", err);
  }
  // The buyer's browser is not here, so match their visitor row by email.
  await stampMilestoneByEmail("reservation", enquiry.email);
  return { ok: true, reservationId: reservation.id, existing: false };
}
