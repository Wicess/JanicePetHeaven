import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
  type RGB,
} from "pdf-lib";
import { programForBreed } from "@/lib/breed-programs";
import {
  homeTypeLabel,
  hoursAloneLabel,
  timelineLabel,
  type PuppyPackValues,
} from "@/lib/puppy-pack-schema";
import { formatCurrency, formatPetAge } from "@/lib/utils";
import { KENNEL, isKennelPlaceholder, licenceLine } from "@/lib/kennel";
import { paymentSafetyText } from "@/lib/payment-safety";

/**
 * Builds the branded PDF pack we email to anyone who enquires about a puppy.
 *
 * Deliberately self-contained: everything a buyer needs to verify us, price
 * us, and check the breed suits them, in one file they can keep, print, or
 * forward to a partner. That last case matters more than it sounds — the
 * second decision-maker in a household usually never visits the website.
 *
 * Typography uses the PDF standard fonts rather than the brand faces. To use
 * Plus Jakarta Sans and Bricolage Grotesque instead, drop the .ttf files into
 * public/brand/fonts/ and register @pdf-lib/fontkit here.
 */

// --- Brand palette, mirroring tailwind.config.ts -------------------------
const INK = rgb(0.067, 0.067, 0.059); // #11110F
const INK_MUTED = rgb(0.361, 0.353, 0.325); // #5C5A53
const CREAM = rgb(0.98, 0.969, 0.949); // #FAF7F2
const CREAM_200 = rgb(0.949, 0.922, 0.878); // #F2EBE0
const TERRACOTTA = rgb(0.886, 0.447, 0.357); // #E2725B
const SAGE = rgb(0.718, 0.769, 0.651); // #B7C4A6

const PAGE_W = 595.28; // A4 portrait
const PAGE_H = 841.89;
const MARGIN = 48;
const CONTENT_W = PAGE_W - MARGIN * 2;
/** Body content must stop here so it never collides with the footer rule. */
const BODY_BOTTOM = 92;

type Fonts = { regular: PDFFont; bold: PDFFont };

/**
 * The PDF standard fonts encode WinAnsi (cp1252) only, and pdf-lib throws on
 * anything outside it. Buyer-supplied text routinely contains characters that
 * are not — emoji, smart spaces pasted from a document, non-Latin names — and
 * a single one of those would otherwise fail the entire pack. Map what has an
 * obvious equivalent, drop the rest.
 *
 * Embedding a real TTF via @pdf-lib/fontkit removes this restriction; see the
 * note at the top of the file.
 */
const CP1252_EXTRAS = new Set([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030,
  0x0160, 0x2039, 0x0152, 0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022,
  0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a, 0x0153, 0x017e, 0x0178,
]);

const SUBSTITUTIONS: Record<string, string> = {
  " ": " ", // thin space
  " ": " ", // narrow no-break space
  " ": " ", // no-break space
  "‑": "-", // non-breaking hyphen
  "−": "-", // minus sign
  "⁄": "/", // fraction slash
};

export function safe(text: string) {
  let out = "";
  for (const char of text) {
    const sub = SUBSTITUTIONS[char];
    if (sub !== undefined) {
      out += sub;
      continue;
    }
    const code = char.codePointAt(0) ?? 0;
    if ((code >= 0x20 && code <= 0xff) || CP1252_EXTRAS.has(code)) {
      out += char;
    }
    // Anything else is dropped rather than allowed to throw.
  }
  return out;
}

/** Uppercase, letter-spaced by hand — pdf-lib has no letter-spacing option. */
function tracked(text: string) {
  return text.toUpperCase().split("").join(" ");
}

/** Greedy word wrap against the real measured width of the font. */
function wrap(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        line = candidate;
      } else {
        if (line) lines.push(line);
        line = word;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Draws wrapped text and returns the y coordinate below it. */
function drawParagraph(
  page: PDFPage,
  text: string,
  opts: {
    x: number;
    y: number;
    font: PDFFont;
    size: number;
    maxWidth: number;
    color?: RGB;
    lineHeight?: number;
  },
) {
  const lh = opts.lineHeight ?? opts.size * 1.45;
  let y = opts.y;
  for (const line of wrap(text, opts.font, opts.size, opts.maxWidth)) {
    page.drawText(safe(line), {
      x: opts.x,
      y,
      font: opts.font,
      size: opts.size,
      color: opts.color ?? INK,
    });
    y -= lh;
  }
  return y;
}

function drawSectionHeading(
  page: PDFPage,
  text: string,
  y: number,
  fonts: Fonts,
) {
  // pdf-lib has no letter-spacing option, so the tracked-caps look the brand
  // uses for eyebrow labels is faked by spacing the characters directly.
  page.drawText(safe(tracked(text)), {
    x: MARGIN,
    y,
    font: fonts.bold,
    size: 9,
    color: INK_MUTED,
  });
  page.drawRectangle({
    x: MARGIN,
    y: y - 8,
    width: CONTENT_W,
    height: 0.8,
    color: CREAM_200,
  });
  return y - 24;
}

export type PuppyPackPet = {
  slug: string;
  name: string;
  breedPrimary: string | null;
  sex: string;
  color: string | null;
  ageMonths: number | null;
  weightLbs: string | null;
  adoptionFeeCents: number;
  microchipId: string | null;
  bio: string | null;
  temperamentNotes: string | null;
  status: string;
  photoUrl: string | null;
};

export async function buildPuppyPackPdf(
  pet: PuppyPackPet,
  submission: PuppyPackValues,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`${KENNEL.name} — Puppy pack for ${pet.name}`);
  doc.setAuthor(KENNEL.name);
  doc.setSubject(
    `Information pack for ${pet.name}, a ${pet.breedPrimary ?? "puppy"}`,
  );
  doc.setCreator(KENNEL.siteUrl);

  const fonts: Fonts = {
    regular: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
  };

  const logo = await embedLogo(doc);
  const photo = await embedPetPhoto(doc, pet.photoUrl);
  const program = programForBreed(pet.breedPrimary);

  // =====================================================================
  // Page 1 — the puppy
  // =====================================================================
  const p1 = doc.addPage([PAGE_W, PAGE_H]);
  let y = drawHeader(p1, fonts, logo);

  p1.drawText(safe("Your puppy pack"), {
    x: MARGIN,
    y: y - 6,
    font: fonts.bold,
    size: 26,
    color: INK,
  });
  y -= 34;
  y = drawParagraph(p1, `Prepared for ${submission.fullName}`, {
    x: MARGIN,
    y,
    font: fonts.regular,
    size: 11,
    maxWidth: CONTENT_W,
    color: INK_MUTED,
  });
  y -= 16;

  // Puppy photo + facts, side by side
  const photoW = 200;
  const photoH = 200;
  if (photo) {
    // Fit inside the box without distorting — a stretched puppy reads as a
    // careless document, which is the opposite of what this pack is for.
    const scale = Math.min(
      photoW / photo.image.width,
      photoH / photo.image.height,
    );
    const w = photo.image.width * scale;
    const h = photo.image.height * scale;
    p1.drawImage(photo.image, {
      x: MARGIN + (photoW - w) / 2,
      y: y - photoH + (photoH - h) / 2,
      width: w,
      height: h,
    });
  } else {
    p1.drawRectangle({
      x: MARGIN,
      y: y - photoH,
      width: photoW,
      height: photoH,
      color: CREAM_200,
    });
  }

  const factX = MARGIN + photoW + 24;
  const factW = CONTENT_W - photoW - 24;
  let fy = y - 4;

  p1.drawText(safe(pet.name), {
    x: factX,
    y: fy - 22,
    font: fonts.bold,
    size: 30,
    color: INK,
  });
  fy -= 46;

  fy = drawParagraph(
    p1,
    [
      pet.breedPrimary,
      pet.sex === "FEMALE" ? "Female" : pet.sex === "MALE" ? "Male" : null,
      pet.color,
      formatPetAge(pet.ageMonths),
    ]
      .filter(Boolean)
      .join("  ·  "),
    {
      x: factX,
      y: fy,
      font: fonts.regular,
      size: 10.5,
      maxWidth: factW,
      color: INK_MUTED,
    },
  );
  fy -= 10;

  const facts: [string, string][] = [
    ["Price", formatCurrency(pet.adoptionFeeCents)],
    ["Status", statusLabel(pet.status)],
    ["Weight now", pet.weightLbs ? `${pet.weightLbs} lb` : "—"],
    ["Microchip", pet.microchipId ?? "Fitted before handover"],
  ];
  for (const [label, value] of facts) {
    p1.drawText(safe(label), {
      x: factX,
      y: fy,
      font: fonts.regular,
      size: 9.5,
      color: INK_MUTED,
    });
    p1.drawText(safe(value), {
      x: factX + 92,
      y: fy,
      font: fonts.bold,
      size: 9.5,
      color: INK,
    });
    fy -= 17;
  }

  y = Math.min(y - photoH, fy) - 30;

  if (pet.bio) {
    y = drawSectionHeading(p1, `About ${pet.name}`, y, fonts);
    y = drawParagraph(p1, pet.bio, {
      x: MARGIN,
      y,
      font: fonts.regular,
      size: 10.5,
      maxWidth: CONTENT_W,
    });
    y -= 14;
  }

  // Price breakdown — the same numbers as the website, no surprises
  y = drawSectionHeading(p1, "What you pay, and when", y, fonts);
  const deposit = 50000;
  const balance = Math.max(0, pet.adoptionFeeCents - deposit);
  const rows: [string, string][] = [
    ["Reservation deposit — refundable for 14 days", formatCurrency(deposit)],
    ["Balance, due at handover", formatCurrency(balance)],
    ["Vet exam, vaccinations, microchip, deworming", "Included"],
    ["Ground delivery to your door (optional)", "+$450"],
  ];
  for (const [label, value] of rows) {
    p1.drawText(safe(label), {
      x: MARGIN,
      y,
      font: fonts.regular,
      size: 10,
      color: INK_MUTED,
    });
    p1.drawText(safe(value), {
      x: PAGE_W - MARGIN - fonts.bold.widthOfTextAtSize(value, 10),
      y,
      font: fonts.bold,
      size: 10,
      color: INK,
    });
    y -= 18;
  }
  p1.drawRectangle({
    x: MARGIN,
    y: y + 6,
    width: CONTENT_W,
    height: 0.8,
    color: CREAM_200,
  });
  y -= 8;
  p1.drawText(safe("Total if you collect in person"), {
    x: MARGIN,
    y,
    font: fonts.bold,
    size: 11,
    color: INK,
  });
  const total = formatCurrency(pet.adoptionFeeCents);
  p1.drawText(safe(total), {
    x: PAGE_W - MARGIN - fonts.bold.widthOfTextAtSize(total, 11),
    y,
    font: fonts.bold,
    size: 11,
    color: INK,
  });


  // =====================================================================
  // Page 2 — process, guarantees, and the honest bit
  // =====================================================================
  const p2 = doc.addPage([PAGE_W, PAGE_H]);
  let y2 = drawHeader(p2, fonts, logo);

  y2 = drawSectionHeading(p2, "How reserving works", y2, fonts);
  const steps: [string, string][] = [
    [
      "1. This information pack",
      "Free. Read it at your own pace — nothing here asks you for money.",
    ],
    [
      "2. Video call",
      `Twenty minutes, where you meet ${pet.name} and their mother live. We answer your questions and ask you ours.`,
    ],
    [
      "3. Reserve",
      "Deposit details come from our own email address and we confirm them with you by phone. Pay the $500 deposit by bank transfer, Zelle or cheque. It is refundable for 14 days.",
    ],
    [
      "4. Handover",
      "Collect in person, or we deliver by road or with an in-cabin flight nanny — never cargo. The balance is due at handover and the microchip transfers to you.",
    ],
    [
      "5. After homecoming",
      "See your own vet within ten days to start the health guarantee. The 2-year genetic guarantee and lifetime take-back are in your contract.",
    ],
  ];
  for (const [title, body] of steps) {
    p2.drawText(safe(title), { x: MARGIN, y: y2, font: fonts.bold, size: 11, color: INK });
    y2 -= 15;
    y2 = drawParagraph(p2, body, {
      x: MARGIN,
      y: y2,
      font: fonts.regular,
      size: 10,
      maxWidth: CONTENT_W,
      color: INK_MUTED,
    });
    y2 -= 10;
  }

  y2 -= 6;
  y2 = drawSectionHeading(p2, "What we guarantee", y2, fonts);
  const guarantees: [string, string][] = [
    ["10-day health guarantee", "Any congenital problem your vet finds in the first 10 days: full refund, or we cover treatment up to the purchase price. Your choice."],
    ["2-year genetic guarantee", "Covers hereditary conditions diagnosed before the second birthday."],
    ["Lifetime take-back", "If you ever cannot keep this dog — any age, any reason — they come back to us. No fee, no judgement."],
  ];
  for (const [title, body] of guarantees) {
    p2.drawText(safe(title), { x: MARGIN, y: y2, font: fonts.bold, size: 11, color: INK });
    y2 -= 15;
    y2 = drawParagraph(p2, body, {
      x: MARGIN,
      y: y2,
      font: fonts.regular,
      size: 10,
      maxWidth: CONTENT_W,
      color: INK_MUTED,
    });
    y2 -= 10;
  }

  if (program) {
    y2 -= 6;

    // Keep the whole disclosure together. Splitting it 4-and-2 left a nearly
    // blank continuation page in every pack; measuring first means the section
    // either fits where it is or starts clean on its own page.
    const sectionHeight =
      24 +
      program.realityCheck.reduce((total, item) => {
        const lines = wrap(item.body, fonts.regular, 9.5, CONTENT_W);
        return total + 14 + lines.length * 9.5 * 1.45 + 8;
      }, 0);

    let realityPage = p2;
    if (y2 - sectionHeight < BODY_BOTTOM) {
      realityPage = doc.addPage([PAGE_W, PAGE_H]);
      y2 = drawHeader(realityPage, fonts, logo);
    }

    y2 = drawSectionHeading(
      realityPage,
      `Before you commit — ${program.breed}`,
      y2,
      fonts,
    );
    // Every item is rendered, spilling onto a continuation page when the
    // remaining space runs out. This section used to be capped at four, which
    // silently dropped the lifetime-cost and surgery-odds entries — the two
    // most expensive surprises — from a document whose entire purpose is that
    // nothing is hidden, and which the buyer signs off as having read.
    for (const item of program.realityCheck) {
      const lines = wrap(item.body, fonts.regular, 9.5, CONTENT_W);
      const needed = 14 + lines.length * 9.5 * 1.45 + 8;

      if (y2 - needed < BODY_BOTTOM) {
        realityPage = doc.addPage([PAGE_W, PAGE_H]);
        y2 = drawHeader(realityPage, fonts, logo);
        y2 = drawSectionHeading(
          realityPage,
          `Before you commit — ${program.breed} (continued)`,
          y2,
          fonts,
        );
      }

      realityPage.drawText(safe(item.title), {
        x: MARGIN,
        y: y2,
        font: fonts.bold,
        size: 10,
        color: TERRACOTTA,
      });
      y2 -= 14;
      y2 = drawParagraph(realityPage, item.body, {
        x: MARGIN,
        y: y2,
        font: fonts.regular,
        size: 9.5,
        maxWidth: CONTENT_W,
        color: INK_MUTED,
      });
      y2 -= 8;
    }
  }


  // =====================================================================
  // Page 3 — their answers, verification, and fraud warning
  // =====================================================================
  const p3 = doc.addPage([PAGE_W, PAGE_H]);
  let y3 = drawHeader(p3, fonts, logo);

  y3 = drawSectionHeading(p3, "What you told us", y3, fonts);
  const answers: [string, string][] = [
    ["Name", submission.fullName],
    ["Email", submission.email],
    ["Phone", submission.phone],
    ["ZIP / postcode", submission.postalCode],
    ["Home", homeTypeLabel(submission.homeType)],
    ["Hours alone on a typical day", hoursAloneLabel(submission.hoursAlone)],
    [
      "Other pets",
      submission.hasOtherPets
        ? submission.otherPetsDetail || "Yes"
        : "None currently",
    ],
    [
      "Children at home",
      submission.hasChildren
        ? submission.childrenAges || "Yes"
        : "None",
    ],
    [
      `Owned a ${pet.breedPrimary ?? "dog of this breed"} before`,
      submission.ownedBreedBefore ? "Yes" : "No",
    ],
    ["Timeline", timelineLabel(submission.timeline)],
  ];
  for (const [label, value] of answers) {
    p3.drawText(safe(label), {
      x: MARGIN,
      y: y3,
      font: fonts.regular,
      size: 10,
      color: INK_MUTED,
    });
    const lines = wrap(value, fonts.bold, 10, CONTENT_W - 190);
    let ly = y3;
    for (const line of lines) {
      p3.drawText(safe(line), { x: MARGIN + 190, y: ly, font: fonts.bold, size: 10, color: INK });
      ly -= 14;
    }
    y3 = Math.min(y3 - 19, ly - 5);
  }

  if (submission.message) {
    y3 -= 8;
    y3 = drawSectionHeading(p3, "Your message", y3, fonts);
    y3 = drawParagraph(p3, submission.message, {
      x: MARGIN,
      y: y3,
      font: fonts.regular,
      size: 10,
      maxWidth: CONTENT_W,
      color: INK_MUTED,
    });
  }

  y3 -= 20;
  y3 = drawSectionHeading(p3, "Check us out before you pay anyone", y3, fonts);
  // Only details a buyer can actually check; placeholders are left out.
  const verify: [string, string][] = (
    [
      ["USDA licence", isKennelPlaceholder("usdaLicence") ? null : KENNEL.usdaLicence],
      ["State kennel permit", isKennelPlaceholder("statePermit") ? null : KENNEL.statePermit],
      ["Address", isKennelPlaceholder("address") ? null : KENNEL.address],
      ["Phone", isKennelPlaceholder("phone") ? null : KENNEL.phone],
      ["Website", KENNEL.siteUrl],
    ] as [string, string | null][]
  ).filter((r): r is [string, string] => Boolean(r[1]));
  for (const [label, value] of verify) {
    p3.drawText(safe(label), { x: MARGIN, y: y3, font: fonts.regular, size: 10, color: INK_MUTED });
    p3.drawText(safe(value), { x: MARGIN + 150, y: y3, font: fonts.bold, size: 10, color: INK });
    y3 -= 18;
  }

  // Fraud warning block — dark, deliberately hard to skim past
  y3 -= 18;
  const warnLines = wrap(
    `Our only website is ${KENNEL.domain} and our only email domain is @${KENNEL.domain}. We do not sell through Facebook Marketplace, Craigslist, WhatsApp or Telegram. ${paymentSafetyText()}`,
    fonts.regular,
    9.5,
    CONTENT_W - 36,
  );
  const warnH = warnLines.length * 14 + 44;
  p3.drawRectangle({
    x: MARGIN,
    y: y3 - warnH + 20,
    width: CONTENT_W,
    height: warnH,
    color: INK,
  });
  p3.drawText(safe(tracked("People impersonate us")), {
    x: MARGIN + 18,
    y: y3,
    font: fonts.bold,
    size: 9,
    color: TERRACOTTA,
  });
  let wy = y3 - 20;
  for (const line of warnLines) {
    p3.drawText(safe(line), { x: MARGIN + 18, y: wy, font: fonts.regular, size: 9.5, color: CREAM });
    wy -= 14;
  }

  // Footers last: the pack grows a continuation page for breeds with a long
  // reality-check list, so "Page X of Y" is only knowable once everything is
  // laid out.
  const pages = doc.getPages();
  pages.forEach((page, i) => drawFooter(page, fonts, i + 1, pages.length));

  return doc.save();
}

// -------------------------------------------------------------------------

function statusLabel(status: string) {
  if (status === "AVAILABLE") return "Available";
  if (status === "PENDING") return "Reserved";
  if (status === "ADOPTED") return "Already homed";
  return status;
}

/** Brand band across the top of every page. */
function drawHeader(page: PDFPage, fonts: Fonts, logo: LogoImage | null) {
  page.drawRectangle({
    x: 0,
    y: PAGE_H - 92,
    width: PAGE_W,
    height: 92,
    color: INK,
  });

  if (logo) {
    // Puppy + stacked script wordmark: taller than a one-line name, so it
    // fills most of the 92pt band.
    const h = 60;
    const w = (logo.width / logo.height) * h;
    page.drawImage(logo.image, {
      x: MARGIN,
      y: PAGE_H - 76,
      width: w,
      height: h,
    });
  } else {
    page.drawText(safe(KENNEL.name), {
      x: MARGIN,
      y: PAGE_H - 52,
      font: fonts.bold,
      size: 20,
      color: CREAM,
    });
  }

  const right = [KENNEL.domain, isKennelPlaceholder("phone") ? null : KENNEL.phone].filter(Boolean).join("  ·  ");
  page.drawText(safe(right), {
    x: PAGE_W - MARGIN - fonts.regular.widthOfTextAtSize(right, 9),
    y: PAGE_H - 46,
    font: fonts.regular,
    size: 9,
    color: SAGE,
  });

  const licence = licenceLine("  ·  ") ?? "";
  page.drawText(safe(licence), {
    x: PAGE_W - MARGIN - fonts.regular.widthOfTextAtSize(licence, 8),
    y: PAGE_H - 60,
    font: fonts.regular,
    size: 8,
    color: SAGE,
  });

  return PAGE_H - 126;
}

function drawFooter(
  page: PDFPage,
  fonts: Fonts,
  pageNumber: number,
  totalPages: number,
) {
  page.drawRectangle({
    x: MARGIN,
    y: 56,
    width: CONTENT_W,
    height: 0.8,
    color: CREAM_200,
  });
  page.drawText(safe([KENNEL.legalName, isKennelPlaceholder("address") ? null : KENNEL.address].filter(Boolean).join(" · ")), {
    x: MARGIN,
    y: 42,
    font: fonts.regular,
    size: 8,
    color: INK_MUTED,
  });
  const num = `Page ${pageNumber} of ${totalPages}`;
  page.drawText(safe(num), {
    x: PAGE_W - MARGIN - fonts.regular.widthOfTextAtSize(num, 8),
    y: 42,
    font: fonts.regular,
    size: 8,
    color: INK_MUTED,
  });
}

type LogoImage = {
  image: Awaited<ReturnType<PDFDocument["embedPng"]>>;
  width: number;
  height: number;
};

async function embedLogo(doc: PDFDocument): Promise<LogoImage | null> {
  try {
    const file = path.join(process.cwd(), "public", "brand", KENNEL.logoFile);
    const bytes = await readFile(file);
    const image = await doc.embedPng(bytes);
    return { image, width: image.width, height: image.height };
  } catch {
    // Wordmark fallback in drawHeader keeps the PDF valid without the asset.
    return null;
  }
}

async function embedPetPhoto(doc: PDFDocument, url: string | null) {
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    const type = res.headers.get("content-type") ?? "";
    const image = type.includes("png")
      ? await doc.embedPng(bytes)
      : await doc.embedJpg(bytes);
    return { image };
  } catch {
    // A missing photo must never fail the whole pack.
    return null;
  }
}
