/**
 * Render sample invoices to PNG for eyeballing the layout:
 *   npx tsx --conditions=react-server --env-file=.env scripts/preview-invoice.tsx [outDir]
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { renderInvoicePng, invoicePhoto } from "@/lib/invoice/render";
import { puppyRequestInvoice, reservationInvoice, shopOrderInvoice } from "@/lib/invoice/build";
import { buildInstructions, reservationMoney } from "@/lib/reservations";
import { db } from "@/lib/db";

async function main() {
const out = process.argv[2] ?? ".";
const pet = await db.pet.findFirst({
  where: { status: "AVAILABLE" },
  include: { media: { where: { type: "PHOTO" }, orderBy: { sortOrder: "asc" }, take: 1 } },
});
if (!pet) throw new Error("no pet");
const photo = await invoicePhoto(pet.media[0]?.url);
const p = { name: pet.name, breedPrimary: pet.breedPrimary, sex: pet.sex, color: pet.color, ageMonths: pet.ageMonths, microchipId: pet.microchipId };
const buyer = { name: "Morgan Ellis", email: "morgan.ellis@example.com", phone: "(555) 010-2299", postalCode: "60601" };

const a = puppyRequestInvoice({ enquiryId: "cmx966m5p00025gb9443gegz3", createdAt: new Date(), pet: p, priceCents: pet.adoptionFeeCents ?? 250000, photo, buyer, plan: "DEPOSIT" });
const money = reservationMoney({ puppyPriceCents: pet.adoptionFeeCents ?? 250000, depositCents: 50000, deliveryCents: 45000 });
const steps = buildInstructions({ rail: "ZELLE", destination: "pay@example.com", accountName: "Janice Pet Heaven", reference: "PH-K7M-Q4R", puppyName: pet.name, money }).split("\n").map((s) => s.replace(/^\d+\.\s*/, ""));
const b = reservationInvoice({ reference: "PH-K7M-Q4R", sentAt: new Date(), pet: p, photo, buyer, money, rail: "ZELLE", accountName: "Janice Pet Heaven", destination: "pay@example.com", steps });
const c = shopOrderInvoice({ number: "JPH-M3K9Q-7TX2", createdAt: new Date(), buyer: { name: buyer.name, email: buyer.email, address: ["14 Lake Shore Dr", "Chicago, IL 60601"] }, items: [{ productName: "Orthopedic puppy bed", variantName: "Medium · Oat", quantity: 1, unitPriceCents: 6400 }, { productName: "Soft training treats", variantName: "Salmon", quantity: 3, unitPriceCents: 1200 }], subtotalCents: 10000, shippingCents: 0, totalCents: 10000 });
for (const [n, d] of [["request", a], ["reservation", b], ["shop", c]] as const) {
  const t = Date.now();
  const png = await renderInvoicePng(d);
  await writeFile(join(out, `invoice-${n}.png`), png);
  console.log(n, png.length, "bytes", Date.now() - t, "ms");
}
await db.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
