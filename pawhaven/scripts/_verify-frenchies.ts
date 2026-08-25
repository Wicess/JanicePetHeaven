import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const pets = await prisma.pet.findMany({
    orderBy: [{ sex: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { media: true } },
      media: { where: { isPrimary: true }, take: 1 },
    },
  });
  const photos = await prisma.petMedia.count({ where: { type: "PHOTO" } });
  const videos = await prisma.petMedia.count({ where: { type: "VIDEO" } });
  console.log(`pets: ${pets.length}   photos: ${photos}   videos: ${videos}\n`);

  for (const p of pets) {
    const primary = p.media[0] ? "yes" : "NO";
    console.log(
      `${p.sex.padEnd(6)} ${p.name.padEnd(10)} ${String(p.ageMonths).padStart(2)}mo  $${(p.adoptionFeeCents / 100).toFixed(0).padStart(5)}  ${String(p._count.media).padStart(3)} media  primary=${primary}`,
    );
  }

  const s = pets[0];
  console.log(`\nsample — ${s.name}`);
  console.log(`  ${s.breedPrimary} | ${s.size} | ${s.weightLbs} lbs | ${s.color}`);
  console.log(`  energy ${s.energyLevel} · kids ${s.goodWithKids} · dogs ${s.goodWithDogs} · cats ${s.goodWithCats}`);
  console.log(`  ${s.status} · houseTrained=${s.isHouseTrained} · fixed=${s.isSpayedNeutered}`);
  console.log(`  bio: ${s.bio}`);
  console.log(`  temperament: ${s.temperamentNotes}`);
  await prisma.$disconnect();
}

main();
