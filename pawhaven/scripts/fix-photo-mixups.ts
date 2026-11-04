/**
 * One-off catalogue correction from a photo-by-photo review (2026-11-04).
 *
 *   npx tsx scripts/fix-photo-mixups.ts <backup.json>            dry run
 *   npx tsx scripts/fix-photo-mixups.ts <backup.json> --apply    write
 *
 * 1. Removes photos that are not the listed puppy: the breed-wide studio
 *    headshot that sat on every listing, a Corgi litter on three Frenchies,
 *    another breeder's logo, adult dogs, litter shots, a person holding a
 *    litter, and littermates' photos copied onto several listings.
 * 2. Corrects the colour field to what the puppy's own photos show.
 * 3. Re-points the lead photo where the old one was removed.
 *
 * Rows are named by id and checked against slug + file name before anything
 * is touched; a JSON backup of every affected pet and photo is written first.
 * The image files themselves stay in R2, so a removed photo can be restored.
 */
import { writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const [backupPath, flag] = process.argv.slice(2);
const APPLY = flag === "--apply";
if (!backupPath) throw new Error("usage: fix-photo-mixups.ts <backup.json> [--apply]");

/** [media id, pet slug, file name, reason] */
const REMOVE: [string, string, string, string][] = [
  ["cmt20tqmi00632o8u0dvxbs05", "alfie", "alfie-03.webp", "littermates from a shared shoot"],
  ["cmt20tqmi00642o8uoiofs2zs", "alfie", "alfie-04.webp", "littermates from a shared shoot"],
  ["cmt20tqmi00652o8uq2rdbc9z", "alfie", "alfie-05.png", "littermates from a shared shoot"],
  ["cmt20tqmi00662o8ug0kjxsnt", "alfie", "alfie-06.webp", "littermates from a shared shoot"],
  ["cmt20tqmi00672o8u5tzpb5fv", "alfie", "alfie-07.webp", "littermates from a shared shoot"],
  ["cmt20tqmi00682o8uc0u21cbr", "alfie", "alfie-08.webp", "breed stock headshot, not this puppy"],
  ["cmt20prib00582o8u8ukbe3yb", "belle", "belle-08.webp", "breed stock headshot, not this puppy"],
  ["cmt20uxjd006f2o8ud4hwkb5t", "clover", "clover-02.webp", "different puppies"],
  ["cmt20uxjd006g2o8u63zlpfxf", "clover", "clover-03.webp", "different puppies"],
  ["cmt20uxjd006j2o8uom9pmbev", "clover", "clover-06.png", "different puppies"],
  ["cmt20uxjd006k2o8u9pxz827l", "clover", "clover-07.png", "different puppies"],
  ["cmt20uxjd006l2o8u0elfojzm", "clover", "clover-08.webp", "different puppies"],
  ["cmt20uxjd006m2o8ufgipxb7m", "clover", "clover-09.webp", "different puppies"],
  ["cmt20f7i7002o2o8uaa0se7o3", "cruz", "cruz-02.webp", "Easton (shared photo)"],
  ["cmt20f7i7002p2o8ugd8wzm3b", "cruz", "cruz-03.webp", "Easton (shared photo)"],
  ["cmt20f7i7002r2o8uej23tn1k", "cruz", "cruz-05.webp", "breed stock headshot, not this puppy"],
  ["cmt209k2g001d2o8u7u0aagq2", "easton", "easton-02.webp", "Cruz (shared photo)"],
  ["cmt209k2g001f2o8u3be976lc", "easton", "easton-04.webp", "Cruz (shared photo)"],
  ["cmt209k2g001g2o8ub4ye5s9u", "easton", "easton-05.webp", "breed stock headshot, not this puppy"],
  ["cmt20kvl9003p2o8u3pve68pc", "gillian", "gillian-04.webp", "breed stock headshot, not this puppy"],
  ["cmt20bm8b001o2o8u6aq09ye7", "jaycee", "jaycee-03.webp", "different puppies"],
  ["cmt20bm8b001p2o8u6vjiuldn", "jaycee", "jaycee-04.webp", "different puppies"],
  ["cmt20bm8b001q2o8u6cvh518w", "jaycee", "jaycee-05.webp", "breed stock headshot, not this puppy"],
  ["cmt20ojxt004q2o8uz1lb69kj", "keanu", "keanu-01.webp", "Novalee (shared photo)"],
  ["cmt20ojxt004r2o8ug3z5bz5z", "keanu", "keanu-03.webp", "Novalee (shared photo)"],
  ["cmt20ojxt004s2o8uaeitjena", "keanu", "keanu-04.webp", "breed stock headshot, not this puppy"],
  ["cmt20hg8w00302o8uguvsj5oj", "lizzie", "lizzie-05.webp", "Miranda (shared photo)"],
  ["cmt20hg8w00312o8un9nrvyas", "lizzie", "lizzie-06.webp", "breed stock headshot, not this puppy"],
  ["cmt206l5t000d2o8uyuhmkl78", "miranda", "miranda-04.webp", "Lizzie (shared photo)"],
  ["cmt206l5t000e2o8uo154x6jc", "miranda", "miranda-05.webp", "Lizzie (shared photo)"],
  ["cmt206l5t000f2o8ucfdtnluw", "miranda", "miranda-06.webp", "breed stock headshot, not this puppy"],
  ["cmt208n8100162o8uma5pu8f2", "niva", "niva-06.webp", "breed stock headshot, not this puppy"],
  ["cmt20n83b004g2o8u2zdzyvqh", "novalee", "novalee-04.webp", "breed stock headshot, not this puppy"],
  ["cmt207tlm000q2o8uyawl6u3o", "palmer", "palmer-03.webp", "littermates from a shared shoot"],
  ["cmt207tlm000r2o8u9deucuts", "palmer", "palmer-04.webp", "littermates from a shared shoot"],
  ["cmt207tlm000s2o8u981oxnj8", "palmer", "palmer-05.webp", "littermates from a shared shoot"],
  ["cmt207tlm000t2o8un822kq1j", "palmer", "palmer-06.webp", "littermates from a shared shoot"],
  ["cmt207tlm000u2o8u03fon6rl", "palmer", "palmer-07.webp", "littermates from a shared shoot"],
  ["cmt207tlm000v2o8uzu6d45rd", "palmer", "palmer-08.webp", "littermates from a shared shoot"],
  ["cmt207tln000w2o8uji0u8mlr", "palmer", "palmer-09.webp", "littermates from a shared shoot"],
  ["cmt207tln000x2o8u6wm7v1mj", "palmer", "palmer-10.webp", "breed stock headshot, not this puppy"],
  ["cmt20ecc1002c2o8utr3q9otx", "sawyer", "sawyer-03.webp", "breed stock headshot, not this puppy"],
  ["cmt20sgpu005r2o8usi9b647a", "saylor", "saylor-03.webp", "breed stock headshot, not this puppy"],
  ["cmt20m4wl00432o8uqn7x16xb", "scotty", "scotty-03.webp", "littermates from a shared shoot"],
  ["cmt20m4wl00442o8ux9ya0mib", "scotty", "scotty-04.png", "littermates from a shared shoot"],
  ["cmt20m4wl00452o8ublu1e6fd", "scotty", "scotty-05.webp", "littermates from a shared shoot"],
  ["cmt20m4wl00462o8upfiyz6a8", "scotty", "scotty-06.webp", "littermates from a shared shoot"],
  ["cmt20m4wl00472o8uhotsw4rf", "scotty", "scotty-07.webp", "littermates from a shared shoot"],
  ["cmt20m4wl00482o8u42tt2p3w", "scotty", "scotty-08.webp", "breed stock headshot, not this puppy"],
  ["cmt20ipbc003c2o8uxuv1d852", "tanner", "tanner-03.webp", "littermates from a shared shoot"],
  ["cmt20ipbc003d2o8u3izcor92", "tanner", "tanner-04.png", "littermates from a shared shoot"],
  ["cmt20ipbc003e2o8utlz3agse", "tanner", "tanner-05.webp", "littermates from a shared shoot"],
  ["cmt20ipbc003f2o8ugaf9sxlq", "tanner", "tanner-06.webp", "littermates from a shared shoot"],
  ["cmt20ipbc003g2o8ur1wb6krg", "tanner", "tanner-07.webp", "littermates from a shared shoot"],
  ["cmt20ipbc003h2o8ub6rwcky9", "tanner", "tanner-08.webp", "breed stock headshot, not this puppy"],
  ["cmt2048yj00022o8u0l9n56yl", "tater", "tater-02.webp", "black-and-tan puppy, not this one"],
  ["cmt2048yj00052o8ugxt9bq7a", "tater", "tater-05.webp", "black-and-tan puppy, not this one"],
  ["cmt2048yj00072o8us0raipm5", "tater", "tater-07.webp", "breed stock headshot, not this puppy"],
  ["cmt20r4yz005f2o8uh00rw9ln", "tiger", "tiger-03.webp", "littermates from a shared shoot"],
  ["cmt20r4yz005g2o8uut7ds05c", "tiger", "tiger-04.webp", "littermates from a shared shoot"],
  ["cmt20r4z0005h2o8uwe5vgerd", "tiger", "tiger-05.webp", "littermates from a shared shoot"],
  ["cmt20r4z0005i2o8up8boi8bw", "tiger", "tiger-06.webp", "littermates from a shared shoot"],
  ["cmt20r4z0005j2o8uithtk4bv", "tiger", "tiger-07.webp", "littermates from a shared shoot"],
  ["cmt20r4z0005k2o8una82ma9r", "tiger", "tiger-08.webp", "littermates from a shared shoot"],
  ["cmt20r4z0005l2o8u6exg3gil", "tiger", "tiger-09.webp", "littermates from a shared shoot"],
  ["cmt20r4z0005m2o8us3jsjahb", "tiger", "tiger-10.webp", "breed stock headshot, not this puppy"],
  ["cmt20d1o800202o8utu93dtdo", "wrigley", "wrigley-03.png", "red-and-white puppies, not this one"],
  ["cmt20d1o800212o8ur3kodkv7", "wrigley", "wrigley-04.webp", "red-and-white puppies, not this one"],
  ["cmt20d1o800222o8uu7bnkil4", "wrigley", "wrigley-05.png", "red-and-white puppies, not this one"],
  ["cmt20d1o800232o8ujbd4bbaf", "wrigley", "wrigley-06.webp", "breed stock headshot, not this puppy"],
  ["cmsv4jitb00769v4yala7vi9v", "blitz", "blitz-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv4o4qn007p9v4y3h3p6elm", "cecily", "cecily-03.webp", "Corgi litter photo"],
  ["cmsv4o4qn007q9v4yd1two46l", "cecily", "cecily-04.webp", "breed stock headshot, not this puppy"],
  ["cmsv42krs00349v4y28vl777t", "cedric", "cedric-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv245c2002upr35zwnuu6me", "clark", "clark-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv4p3nv008f9v4ytrww9szy", "clayton", "clayton-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv4p3nw008m9v4yguk64t8s", "clayton", "clayton-10.webp", "adult dogs"],
  ["cmsv4p3nw008n9v4ykpz7q4zy", "clayton", "clayton-11.webp", "adult dogs"],
  ["cmsv3es6r000qcq5sk738ogb0", "colette", "colette-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv2l901006tpr35sxjlwx8h", "coral", "coral-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv2qi5m009jpr35yjo85fss", "danica", "danica-03.webp", "Corgi litter photo"],
  ["cmsv2qi5m009kpr35cy1we297", "danica", "danica-04.webp", "breed stock headshot, not this puppy"],
  ["cmsv3d9zi0002cq5sb2g3idxf", "diego", "diego-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv1yudf001cpr35btjhrrni", "ezra", "ezra-03.webp", "breed stock headshot, not this puppy"],
  ["cmsv3sjzn00029v4yzhlnbs7t", "fred", "fred-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv29aut004ypr35n7x9wp7s", "harmony", "harmony-03.webp", "breed stock headshot, not this puppy"],
  ["cmsv29aut0053pr35cs0amx0x", "harmony", "harmony-09.webp", "litter shot"],
  ["cmsv29aut0054pr35c5d0odjh", "harmony", "harmony-10.webp", "person holding a litter"],
  ["cmsv26k910040pr3504w03gjy", "hayden", "hayden-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv21zn30021pr35oxmq0set", "jazz", "jazz-03.webp", "breed stock headshot, not this puppy"],
  ["cmsv44f1u003o9v4yb36utopp", "kaye", "kaye-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv47xpf004m9v4y3lu7n534", "lucius", "lucius-03.webp", "breed stock headshot, not this puppy"],
  ["cmsv3y28g000x9v4yqyroku2t", "marissa", "marissa-03.webp", "Corgi litter photo"],
  ["cmsv3y28g000y9v4ykex1pt2v", "marissa", "marissa-04.webp", "breed stock headshot, not this puppy"],
  ["cmsv2dxhd0063pr35vfs6slp0", "melody", "melody-03.webp", "breed stock headshot, not this puppy"],
  ["cmsv2dxhd006bpr35nzz75fyg", "melody", "melody-12.webp", "person holding a litter"],
  ["cmsv4ctcq006b9v4yf818qsm4", "mitch", "mitch-03.webp", "breed stock headshot, not this puppy"],
  ["cmsv4ctcq006j9v4yn5divhg7", "mitch", "mitch-12.webp", "adult chocolate dog"],
  ["cmsv4ifs9006s9v4ykn21lc3c", "peggy", "peggy-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv4ifs9006z9v4y4mr0xeim", "peggy", "peggy-10.webp", "adult red fawn dog"],
  ["cmsv41q3j002f9v4ytkxr74vv", "romy", "romy-03.webp", "breed stock headshot, not this puppy"],
  ["cmsv407eh001s9v4yf3cw6077", "scrappy", "scrappy-02.png", "another breeder's logo"],
  ["cmsv407eh001t9v4yfbo7ajck", "scrappy", "scrappy-03.webp", "breed stock headshot, not this puppy"],
  ["cmsv1xiyg0002pr35pvpvw5w8", "shepherd", "shepherd-03.webp", "breed stock headshot, not this puppy"],
  ["cmsv4a2u8005f9v4yb725geip", "solara", "solara-02.webp", "breed stock headshot, not this puppy"],
  ["cmsv2bqyd005kpr35wdxssd1d", "sonnet", "sonnet-03.webp", "breed stock headshot, not this puppy"],
  ["cmsv2bqyd005qpr35bqlr68xf", "sonnet", "sonnet-10.webp", "person holding a litter"],
  ["cmswz3dg40058gwnlq75556yz", "aqua", "aqua-03.webp", "breed stock headshot, not this puppy"],
  ["cmswyw6cy003jgwnlgvhayrib", "baxter", "baxter-03.webp", "breed stock headshot, not this puppy"],
  ["cmswyjq61001sgwnlmttalh9k", "bunny", "bunny-03.webp", "breed stock headshot, not this puppy"],
  ["cmswymagb0025gwnlo12wbqoh", "burke", "burke-03.webp", "breed stock headshot, not this puppy"],
  ["cmswyyt4n0047gwnldj4gcag5", "carter", "carter-03.webp", "breed stock headshot, not this puppy"],
  ["cmswytit20037gwnlzvafqo9h", "cat-woman", "cat-woman-02.webp", "breed stock headshot, not this puppy"],
  ["cmswyx72r003wgwnlos71fgtd", "cherie", "cherie-02.webp", "breed stock headshot, not this puppy"],
  ["cmswyp2cl002igwnl9yc43r96", "cheyenne", "cheyenne-03.webp", "breed stock headshot, not this puppy"],
  ["cmswz4ov4005kgwnldb85z4dr", "dallas", "dallas-02.webp", "breed stock headshot, not this puppy"],
  ["cmswz4ov4005rgwnltosdnu3o", "dallas", "dallas-10.jpg", "littermate shot shared with Fred"],
  ["cmswz6akm0066gwnlzt1rnewr", "fred-poodle", "fred-02.webp", "breed stock headshot, not this puppy"],
  ["cmswz6akm006agwnlh8ga71iz", "fred-poodle", "fred-07.webp", "littermate shot shared with Dallas"],
  ["cmswz6akm006dgwnl977i4wci", "fred-poodle", "fred-10.jpg", "littermate shot shared with Dallas"],
  ["cmswz6akn006egwnlevtlsrxx", "fred-poodle", "fred-11.webp", "adult dog"],
  ["cmswyrph8002vgwnlxy0iz1k3", "fresno", "fresno-03.webp", "breed stock headshot, not this puppy"],
  ["cmswyayi5000dgwnl0l84622w", "hilda", "hilda-03.webp", "breed stock headshot, not this puppy"],
  ["cmswydrro000qgwnlkpx1wl7i", "keegan", "keegan-03.webp", "breed stock headshot, not this puppy"],
  ["cmswz0j6h004kgwnlupfmg0zj", "louella", "louella-03.webp", "breed stock headshot, not this puppy"],
  ["cmswyg4ts0013gwnlhfbx600r", "presley", "presley-03.webp", "breed stock headshot, not this puppy"],
  ["cmswz5bu3005vgwnltf066zqf", "rainey", "rainey-02.webp", "breed stock headshot, not this puppy"],
  ["cmswz7zyw006hgwnlo25gxcij", "tamago", "tamago-03.webp", "breed stock headshot, not this puppy"],
  ["cmswz27b9004wgwnlcbxa2ud6", "tony", "tony-03.webp", "breed stock headshot, not this puppy"],
  ["cmswygy31001ggwnltvqjlc0o", "walker", "walker-03.webp", "breed stock headshot, not this puppy"],
  ["cmswy8g6e0002gwnlms4f7inm", "wiggles", "wiggles-02.webp", "breed stock headshot, not this puppy"],
  ["cmswy8g6e0008gwnlg9oom6x1", "wiggles", "wiggles-09.webp", "litter shot"],
];

const COLOUR: Record<string, string> = {
  alfie: "Blenheim · Mini · F1B",
  keanu: "Blenheim · Mini · F1B",
  novalee: "Blenheim · Mini · F1B",
  cruz: "Black and white · Mini · F1",
  jaycee: "Apricot · Mini · F1B",

  blitz: "Smooth coat · Fawn merle",
  cecily: "Smooth coat · Blue",
  cedric: "Smooth coat · Blue and tan",
  clark: "Smooth coat · Brindle",
  clayton: "Fluffy coat · Lilac fawn",
  colette: "Smooth coat · Lilac",
  coral: "Smooth coat · Blue merle",
  danica: "Smooth coat · Blue and tan",
  diego: "Fluffy coat · Lilac",
  ezra: "Smooth coat · Blue fawn",
  fred: "Fluffy coat · Lilac",
  hayden: "Fluffy coat · Black and tan",
  jazz: "Fluffy coat · Cream",
  kaye: "Smooth coat · Brindle",
  lucius: "Fluffy coat · Platinum merle",
  marissa: "Smooth coat · Blue and tan",
  melody: "Fluffy coat · Lilac",
  mitch: "Fluffy coat · Cream",
  peggy: "Smooth coat · Cream",
  romy: "Smooth coat · Black and tan",
  scrappy: "Fluffy coat · Black",
  shepherd: "Smooth coat · Lilac merle",
  solara: "Smooth coat · Blue and tan merle",
  sonnet: "Smooth coat · Lilac",

  aqua: "Toy Poodle · Red",
  baxter: "Mini Poodle · Chocolate phantom",
  bunny: "Mini Poodle · Cream",
  burke: "Mini Poodle · Chocolate merle",
  carter: "Mini Poodle · Chocolate",
  "cat-woman": "Mini Poodle · Parti (white and black)",
  cherie: "Mini Poodle · Red",
  cheyenne: "Mini Poodle · Black",
  dallas: "Mini Poodle · Red",
  "fred-poodle": "Mini Poodle · Red",
  fresno: "Mini Poodle · Chocolate merle",
  hilda: "Mini Poodle · Chocolate phantom",
  keegan: "Mini Poodle · Chocolate and white",
  presley: "Mini Poodle · Chocolate phantom",
  rainey: "Mini Poodle · Parti (white and black)",
  tamago: "Mini Poodle · Red",
  tony: "Mini Poodle · Chocolate",
  wiggles: "Mini Poodle · Red",
};

async function main() {
  const ids = REMOVE.map((r) => r[0]);
  const media = await db.petMedia.findMany({ where: { id: { in: ids } }, include: { pet: { select: { slug: true } } } });
  const byId = new Map(media.map((m) => [m.id, m]));
  for (const [id, slug, file] of REMOVE) {
    const m = byId.get(id);
    if (!m) throw new Error(`missing media ${id} (${slug}/${file})`);
    if (m.pet.slug !== slug || m.url.split("/").pop() !== file) throw new Error(`mismatch ${id}: ${m.pet.slug}/${m.url}`);
  }
  const slugs = [...new Set([...REMOVE.map((r) => r[1]), ...Object.keys(COLOUR)])];
  const pets = await db.pet.findMany({ where: { slug: { in: slugs } }, include: { media: { orderBy: { sortOrder: "asc" } } } });
  if (pets.length !== slugs.length) throw new Error(`expected ${slugs.length} pets, found ${pets.length}`);
  writeFileSync(backupPath, JSON.stringify({ at: new Date().toISOString(), pets }, null, 1));
  console.log(`backup: ${pets.length} pets -> ${backupPath}`);

  const removing = new Set(ids);
  const ops = [];
  for (const p of pets) {
    const next = COLOUR[p.slug];
    if (next && next !== p.color) {
      console.log(`colour  ${p.slug}: "${p.color}" -> "${next}"`);
      ops.push(db.pet.update({ where: { id: p.id }, data: { color: next } }));
    }
    const keep = p.media.filter((m) => !removing.has(m.id));
    const gone = p.media.length - keep.length;
    if (gone) console.log(`photos  ${p.slug}: remove ${gone}, keep ${keep.filter((m) => m.type === "PHOTO").length} photos`);
    if (gone && !keep.some((m) => m.isPrimary)) {
      const lead = keep.find((m) => m.type === "PHOTO");
      if (!lead) throw new Error(`${p.slug} would have no photos`);
      console.log(`lead    ${p.slug}: -> ${lead.url.split("/").pop()}`);
      ops.push(db.petMedia.update({ where: { id: lead.id }, data: { isPrimary: true } }));
    }
  }
  ops.unshift(db.petMedia.deleteMany({ where: { id: { in: ids } } }));
  if (!APPLY) return console.log(`\ndry run: ${ids.length} photos, ${ops.length - 1} other updates. Re-run with --apply.`);
  await db.$transaction(ops);
  console.log(`\napplied: removed ${ids.length} photos, ${ops.length - 1} other updates.`);
}
main().finally(() => db.$disconnect());
