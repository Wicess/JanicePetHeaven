import { PrismaClient } from "@prisma/client";
import { existsSync } from "node:fs";
import path from "node:path";
const prisma = new PrismaClient();
async function main() {
  const rows = await prisma.petMedia.findMany({ select: { url: true } });
  const missing = rows.filter((r) => !existsSync(path.join(process.cwd(), "public", r.url)));
  console.log(`  ${rows.length} media rows, ${missing.length} missing on disk`);
  missing.slice(0, 5).forEach((m) => console.log("   missing:", m.url));
  await prisma.$disconnect();
}
main();
