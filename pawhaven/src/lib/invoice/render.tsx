import "server-only";
import * as React from "react";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { KENNEL, contactLines, licenceLine } from "@/lib/kennel";
import { CANVAS, InvoiceDocument, WIDTH } from "./document";
import type { InvoiceData } from "./types";

/**
 * InvoiceData → PNG.
 *
 * Satori needs a canvas height up front and an invoice's height depends on how
 * its text wraps, so it is drawn on a deliberately tall canvas and the empty
 * cream below the card is trimmed off afterwards. No measuring code to drift
 * out of step with the layout.
 *
 * Fonts and the wordmark live in /assets/invoice (traced into every server
 * function by next.config.ts), not /public, which is not part of the function
 * bundle on Vercel.
 */

const ASSETS = join(process.cwd(), "assets/invoice");
const WORDMARK_ASPECT = 882 / 440;

type FontDef = { name: string; data: Buffer; weight: 500 | 600 | 700 | 800; style: "normal" };

let fontsP: Promise<FontDef[]> | null = null;
function fonts(): Promise<FontDef[]> {
  fontsP ??= Promise.all(
    (
      [
        ["Plus Jakarta Sans", "plus-jakarta-sans", 500],
        ["Plus Jakarta Sans", "plus-jakarta-sans", 600],
        ["Plus Jakarta Sans", "plus-jakarta-sans", 700],
        ["Plus Jakarta Sans", "plus-jakarta-sans", 800],
        ["Bricolage Grotesque", "bricolage-grotesque", 600],
        ["Bricolage Grotesque", "bricolage-grotesque", 700],
        ["Bricolage Grotesque", "bricolage-grotesque", 800],
      ] as const
    ).map(async ([name, file, weight]) => ({
      name,
      weight,
      style: "normal" as const,
      data: await readFile(join(ASSETS, `${file}-${weight}.woff`)),
    })),
  ).catch((err) => {
    console.error("[invoice] fonts missing, using the default face", err);
    fontsP = null;
    return [];
  });
  return fontsP;
}

let wordmarkP: Promise<string | null> | null = null;
function wordmark(): Promise<string | null> {
  wordmarkP ??= readFile(join(ASSETS, "wordmark-light.png"))
    .then((b) => `data:image/png;base64,${b.toString("base64")}`)
    .catch(() => null);
  return wordmarkP;
}

/**
 * A catalogue photo (WebP in R2) as a square JPEG data URI — next/og cannot
 * decode WebP. Null on any failure: the invoice still renders without it.
 */
export async function invoicePhoto(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const jpeg = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(420, 420, { fit: "cover", position: "attention" })
      .jpeg({ quality: 86 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

/** The seller block: name plus only the contact details that are real. */
function fromLines(): string[] {
  return [
    KENNEL.legalName || KENNEL.name,
    KENNEL.inboxEmail,
    ...contactLines(),
    licenceLine() ?? "",
  ].filter(Boolean);
}

/**
 * A canvas comfortably taller than the invoice (the excess is trimmed). Kept
 * close to the real height on purpose: rasterising empty canvas is not free.
 */
function canvasHeight(d: InvoiceData): number {
  const chars = (xs: readonly string[]) => xs.reduce((n, x) => n + x.length, 0);
  return Math.round(
    1250 +
      (d.puppy ? 300 : 0) +
      d.lines.length * 95 +
      d.totals.length * 45 +
      (d.payment ? 300 + d.payment.rows.length * 50 + d.payment.steps.length * 30 + chars(d.payment.steps) / 2.2 : 0) +
      d.notes.length * 40 +
      chars(d.notes) / 2.5 +
      (d.billTo.address?.length ?? 0) * 30,
  );
}

export async function renderInvoicePng(data: InvoiceData): Promise<Buffer> {
  const [f, mark] = await Promise.all([fonts(), wordmark()]);
  const img = new ImageResponse(
    (
      <InvoiceDocument
        data={data}
        wordmark={mark}
        wordmarkAspect={WORDMARK_ASPECT}
        domain={KENNEL.domain}
        from={fromLines()}
      />
    ),
    { width: WIDTH, height: canvasHeight(data), ...(f.length ? { fonts: f } : {}) },
  );
  const raw = Buffer.from(await img.arrayBuffer());

  // Cut the unused canvas, then give back an even margin on every side.
  return sharp(raw)
    .trim({ background: CANVAS, threshold: 4 })
    .extend({ top: 40, bottom: 40, left: 40, right: 40, background: CANVAS })
    .png({ compressionLevel: 6 })
    .toBuffer();
}
