/**
 * Everything an invoice image shows, already decided. The document component
 * only lays this out — no money arithmetic or wording happens at render time,
 * so what a buyer sees is exactly what the caller computed and saved.
 */

export type InvoiceTone = "pending" | "paid" | "info";

export interface InvoiceLine {
  readonly name: string;
  /** Second line under the name: breed, colour, variant… */
  readonly detail?: string | null;
  readonly qty: number;
  /** Null when the line has no fixed price (shown as `amountLabel`). */
  readonly unitCents: number | null;
  /** Shown instead of a computed amount, e.g. "Quoted to your ZIP". */
  readonly amountLabel?: string | null;
}

export interface InvoiceRow {
  readonly label: string;
  readonly value: string;
  readonly muted?: boolean;
}

export interface InvoicePuppy {
  readonly name: string;
  /** JPEG data URI — next/og cannot decode the WebP originals. */
  readonly photo: string | null;
  readonly facts: readonly InvoiceRow[];
}

export interface InvoiceData {
  /** "INVOICE", "ORDER INVOICE"… */
  readonly title: string;
  readonly numberLabel: string;
  readonly number: string;
  readonly date: string;
  readonly status: { readonly label: string; readonly tone: InvoiceTone };
  readonly billTo: {
    readonly name: string;
    readonly email: string;
    readonly phone?: string | null;
    readonly address?: readonly string[];
  };
  readonly puppy?: InvoicePuppy | null;
  readonly lines: readonly InvoiceLine[];
  /** Subtotal, delivery, deposit… in display order. */
  readonly totals: readonly InvoiceRow[];
  /** The one highlighted figure. */
  readonly due: { readonly label: string; readonly cents: number; readonly caption?: string | null };
  /** Where and how to pay, when payment details exist. */
  readonly payment?: {
    readonly method: string;
    readonly rows: readonly InvoiceRow[];
    readonly steps: readonly string[];
  } | null;
  readonly notes: readonly string[];
}
