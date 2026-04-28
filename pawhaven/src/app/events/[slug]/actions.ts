"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { guardFormSubmission } from "@/lib/security";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  name: z.string().min(2, "Required"),
  partySize: z.coerce.number().min(1).max(20),
});

export type RsvpState =
  | { ok: false; error?: string }
  | { ok: true };

export async function rsvpEvent(
  eventSlug: string,
  _prev: RsvpState,
  formData: FormData,
): Promise<RsvpState> {
  const guard = await guardFormSubmission(formData, {
    scope: "rsvp",
    limit: { max: 5, window: "10m" },
  });
  if (!guard.ok) return { ok: false, error: guard.message };

  const parsed = schema.safeParse({
    email: formData.get("email"),
    name: formData.get("name"),
    partySize: formData.get("partySize"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }
  const data = parsed.data;

  const event = await db.event.findUnique({
    where: { slug: eventSlug },
    select: { id: true },
  });
  if (!event) return { ok: false, error: "Event not found" };

  const session = await getSession();
  const user = await db.user.upsert({
    where: { email: data.email.toLowerCase() },
    update: { name: data.name },
    create: {
      email: data.email.toLowerCase(),
      name: data.name,
      role: session?.role ?? "ADOPTER",
    },
  });

  await db.eventRsvp.upsert({
    where: { eventId_userId: { eventId: event.id, userId: user.id } },
    update: { partySize: data.partySize, attending: true },
    create: {
      eventId: event.id,
      userId: user.id,
      partySize: data.partySize,
      attending: true,
    },
  });

  revalidatePath(`/events/${eventSlug}`);
  revalidatePath("/events");
  return { ok: true };
}
