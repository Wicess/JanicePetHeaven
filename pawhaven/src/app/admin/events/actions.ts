"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { eventSchema, type EventValues } from "@/lib/event-schema";

export type EventActionResult =
  | { ok: true; eventId: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

function toData(values: EventValues) {
  return {
    slug: values.slug,
    title: values.title,
    description: values.description?.trim() || null,
    startTime: new Date(values.startTime),
    endTime: new Date(values.endTime),
    location: values.location?.trim() || null,
    capacity:
      typeof values.capacity === "number" ? values.capacity : null,
    type: values.type,
    coverImage: values.coverImage?.trim() || null,
    isPublished: values.isPublished,
  };
}

export async function createEvent(
  values: EventValues,
): Promise<EventActionResult> {
  const admin = await requireAdmin();
  const parsed = eventSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) {
      const k = i.path.join(".");
      if (!fieldErrors[k]) fieldErrors[k] = i.message;
    }
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
      fieldErrors,
    };
  }

  const data = toData(parsed.data);
  const slugClash = await db.event.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (slugClash) {
    return {
      ok: false,
      error: "An event with that slug already exists",
      fieldErrors: { slug: "Slug is taken" },
    };
  }

  const event = await db.event.create({ data });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "event.created",
      entity: "Event",
      entityId: event.id,
      metadata: { slug: event.slug },
    },
  });
  revalidatePath("/admin/events");
  revalidatePath("/events");
  redirect(`/admin/events/${event.id}/edit?created=1`);
}

export async function updateEvent(
  eventId: string,
  values: EventValues,
): Promise<EventActionResult> {
  const admin = await requireAdmin();
  const parsed = eventSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) {
      const k = i.path.join(".");
      if (!fieldErrors[k]) fieldErrors[k] = i.message;
    }
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
      fieldErrors,
    };
  }

  const data = toData(parsed.data);
  const slugClash = await db.event.findFirst({
    where: { slug: data.slug, id: { not: eventId } },
    select: { id: true },
  });
  if (slugClash) {
    return {
      ok: false,
      error: "Another event uses that slug",
      fieldErrors: { slug: "Slug is taken" },
    };
  }

  const event = await db.event.update({
    where: { id: eventId },
    data,
  });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "event.updated",
      entity: "Event",
      entityId: event.id,
    },
  });
  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${event.id}/edit`);
  revalidatePath("/events");
  revalidatePath(`/events/${event.slug}`);
  return { ok: true, eventId: event.id };
}

export async function deleteEvent(eventId: string) {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:delete")) {
    return {
      ok: false,
      error: "Only an admin can delete this. Ask an admin.",
    };
  }
  const event = await db.event.findUnique({
    where: { id: eventId },
    select: { slug: true },
  });
  if (!event) return { ok: false, error: "Event not found" };
  await db.event.delete({ where: { id: eventId } });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "event.deleted",
      entity: "Event",
      entityId: eventId,
      metadata: { slug: event.slug },
    },
  });
  revalidatePath("/admin/events");
  revalidatePath("/events");
  redirect("/admin/events");
}
