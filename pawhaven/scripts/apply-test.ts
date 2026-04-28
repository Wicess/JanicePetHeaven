import {
  applicationSchema,
  APPLICATION_DEFAULTS,
} from "../src/lib/application-schema";
import { PrismaClient } from "@prisma/client";

async function run() {
  const sample = {
    ...APPLICATION_DEFAULTS,
    fullName: "Jordan Test",
    email: "jordan.test@example.com",
    phone: "(512) 555-0100",
    addressLine1: "100 Demo St",
    city: "Austin",
    state: "TX",
    postalCode: "78704",
    housingType: "HOUSE" as const,
    ownsHome: true,
    hasYard: true,
    hasFence: true,
    fenceHeightFt: 6,
    householdSize: 2,
    hasChildren: false,
    workSchedule: "Hybrid, home most afternoons",
    hoursAlone: 6,
    fitNarrative:
      "Willow looks like a calm match for our quiet home and morning runs.",
  };

  const parsed = applicationSchema.safeParse(sample);
  console.log("schema valid:", parsed.success);
  if (!parsed.success) {
    console.error(parsed.error.format());
    process.exit(1);
  }

  const db = new PrismaClient();
  const pet = await db.pet.findUnique({
    where: { slug: "willow" },
    select: { id: true },
  });
  const user = await db.user.upsert({
    where: { email: sample.email },
    update: { name: sample.fullName },
    create: { email: sample.email, name: sample.fullName, role: "ADOPTER" },
  });
  const app = await db.application.create({
    data: {
      petId: pet!.id,
      applicantId: user.id,
      status: "SUBMITTED",
      submittedAt: new Date(),
      housingType: sample.housingType,
      ownsHome: sample.ownsHome,
      hasYard: sample.hasYard,
      hasFence: sample.hasFence,
      fenceHeightFt: sample.fenceHeightFt,
      householdSize: sample.householdSize,
      hasChildren: sample.hasChildren,
      workSchedule: sample.workSchedule,
      hoursAlone: sample.hoursAlone,
      fitNarrative: sample.fitNarrative,
    },
  });
  console.log(
    "application created:",
    app.id.slice(0, 12),
    "status:",
    app.status,
  );
  await db.application.delete({ where: { id: app.id } });
  await db.user.delete({ where: { id: user.id } });
  console.log("cleanup OK");
  await db.$disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
