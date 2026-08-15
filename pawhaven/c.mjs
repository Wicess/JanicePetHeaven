import { readFileSync } from "node:fs";
for (const l of readFileSync(".env","utf8").split("\n")) { const m=l.match(/^([A-Z_]+)=["']?(.*?)["']?$/); if(m) process.env[m[1]]=m[2]; }
const { PrismaClient } = await import("@prisma/client");
const { Pool, neonConfig } = await import("@neondatabase/serverless");
const { PrismaNeon } = await import("@prisma/adapter-neon");
const ws = (await import("ws")).default;
neonConfig.webSocketConstructor = ws; neonConfig.poolQueryViaFetch = true;
const db = new PrismaClient({ adapter: new PrismaNeon(new Pool({ connectionString: process.env.DATABASE_URL })) });
const pet = await db.pet.findUnique({ where: { slug: "french-bulldog-nova" }, select: { id: true, name: true } });
console.log("  original name:", pet.name);
await db.pet.update({ where: { id: pet.id }, data: { name: "CACHETEST" } });
console.log("  renamed to CACHETEST in the database");
