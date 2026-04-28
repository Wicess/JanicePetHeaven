"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export type ToggleSavedPetResult =
  | { ok: true; saved: boolean }
  | { ok: false; needsAuth: true };

export async function toggleSavedPet(
  petId: string,
): Promise<ToggleSavedPetResult> {
  const user = await getSession();
  if (!user) return { ok: false, needsAuth: true };

  const existing = await db.savedPet.findUnique({
    where: { userId_petId: { userId: user.id, petId } },
  });

  if (existing) {
    await db.savedPet.delete({ where: { id: existing.id } });
    revalidatePath("/account");
    return { ok: true, saved: false };
  }

  await db.savedPet.create({
    data: { userId: user.id, petId },
  });
  revalidatePath("/account");
  return { ok: true, saved: true };
}
