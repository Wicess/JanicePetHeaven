import { db } from "../src/lib/db";
import { randomBytes } from "node:crypto";

async function run() {
  const email = "auth.test@example.com";
  const user = await db.user.upsert({
    where: { email },
    update: { name: "Auth Test" },
    create: { email, name: "Auth Test", role: "ADOPTER" },
  });
  console.log("user:", user.id.slice(0, 12), user.email);

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const session = await db.session.create({
    data: { userId: user.id, token, expiresAt },
  });
  console.log("session token:", token.slice(0, 16) + "...");

  // Add a saved pet
  const pet = await db.pet.findUnique({ where: { slug: "willow" } });
  if (pet) {
    const saved = await db.savedPet.upsert({
      where: { userId_petId: { userId: user.id, petId: pet.id } },
      update: {},
      create: { userId: user.id, petId: pet.id },
    });
    console.log("saved pet:", saved.id.slice(0, 12));
  }

  // Verify retrieval like getSession does
  const got = await db.session.findUnique({
    where: { token },
    include: { user: { select: { id: true, email: true, name: true, role: true } } },
  });
  console.log("retrieved session user:", got?.user.email);

  // Cleanup
  await db.session.delete({ where: { id: session.id } });
  if (pet) {
    await db.savedPet.delete({
      where: { userId_petId: { userId: user.id, petId: pet.id } },
    });
  }
  await db.user.delete({ where: { id: user.id } });
  console.log("cleanup OK");
  await db.$disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });
