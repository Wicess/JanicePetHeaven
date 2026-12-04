/* eslint-disable @next/next/no-img-element */
/**
 * The invoice as an element tree for next/og (Satori): flexbox only, every
 * multi-child box is display:flex, images are data URIs.
 *
 * Look: warm editorial — cream paper inside a hairline tray, an ink header
 * carrying the script wordmark, one terracotta figure for what is due. The
 * canvas is rendered taller than needed and trimmed afterwards (render.tsx),
 * so nothing here has to predict its own height.
 */

import * as React from "react";
import type { InvoiceData, InvoiceRow, InvoiceTone } from "./types";

export const CANVAS = "#F2EBE0";
const PAPER = "#FCFAF6";
const INK = "#11110F";
const SOFT = "#2A2924";
const MUTED = "#6B6860";
const HAIR = "#E4DDD2";
const TERRA = "#E2725B";
const TERRA_LIGHT = "#F2A78F";
const TEAL = "#1F6A78";
const TEAL_SOFT = "#E3EEF0";
const SAGE_DARK = "#5E7350";
const SAGE_SOFT = "#E5EBDC";

const DISPLAY = "Bricolage Grotesque";

/* Satori sizes text to its natural width unless every box has one, so the
   layout is pinned to pixels: 1080 canvas − 2×40 margin − 2×8 tray − 2×52
   body padding = 880 content width. */
export const WIDTH = 1080;
const PAPER_W = WIDTH - 80 - 16;
const CW = PAPER_W - 104;
const BEZEL_INNER = (pad: number) => CW - 14 - pad * 2;
const PHOTO = 210;
const TOTALS_W = 470;
const BODY = "Plus Jakarta Sans";

export const money = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const TONES: Record<InvoiceTone, { bg: string; fg: string; dot: string }> = {
  pending: { bg: "#FBE7DF", fg: "#A9452F", dot: TERRA },
  paid: { bg: SAGE_SOFT, fg: SAGE_DARK, dot: SAGE_DARK },
  info: { bg: TEAL_SOFT, fg: TEAL, dot: TEAL },
};

function Eyebrow({ children, color = MUTED }: { children: string; color?: string }) {
  return (
    <span style={{ fontFamily: BODY, fontSize: 13, fontWeight: 700, letterSpacing: 2.6, color }}>
      {children.toUpperCase()}
    </span>
  );
}

/** Outer tray + inner core: the card reads as a plate sitting in a frame. */
function Bezel({ children, inner = "#FFFFFF", pad = 28 }: { children: React.ReactNode; inner?: string; pad?: number }) {
  return (
    <div
      style={{
        display: "flex",
        padding: 6,
        borderRadius: 26,
        background: "#EFE9DF",
        border: `1px solid ${HAIR}`,
        width: CW,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: CW - 14,
          padding: pad,
          borderRadius: 20,
          background: inner,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function Rows({ rows, width, valueWeight = 700 }: { rows: readonly InvoiceRow[]; width: number; valueWeight?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width }}>
      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 24,
            paddingTop: 9,
            paddingBottom: 9,
            borderTop: i === 0 ? "none" : `1px solid ${HAIR}`,
            fontFamily: BODY,
            fontSize: 17,
          }}
        >
          <span style={{ display: "flex", color: MUTED, width: Math.round(width * 0.42) }}>{r.label}</span>
          <span
            style={{
              display: "flex",
              justifyContent: "flex-end",
              width: Math.round(width * 0.58) - 24,
              color: r.muted ? MUTED : INK,
              fontWeight: r.muted ? 500 : valueWeight,
              textAlign: "right",
              wordBreak: "break-word",
            }}
          >
            {r.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function InvoiceDocument({
  data,
  wordmark,
  wordmarkAspect,
  domain,
  from,
}: {
  data: InvoiceData;
  wordmark: string | null;
  wordmarkAspect: number;
  domain: string;
  /** Seller block: name, then whatever contact lines are real. */
  from: readonly string[];
}) {
  const tone = TONES[data.status.tone];
  const factsW = BEZEL_INNER(22) - (data.puppy?.photo ? PHOTO + 28 : 0);
  const W_H = 84;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: CANVAS,
        padding: 40,
        fontFamily: BODY,
        color: INK,
      }}
    >
      {/* Tray */}
      <div
        style={{
          display: "flex",
          padding: 8,
          borderRadius: 40,
          background: "#E9E1D5",
          border: `1px solid #DDD4C6`,
          width: WIDTH - 80,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: PAPER_W,
            borderRadius: 32,
            background: PAPER,
          }}
        >
          {/* ── Header ─────────────────────────────────────────────── */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "40px 52px",
              background: INK,
              borderTopLeftRadius: 32,
              borderTopRightRadius: 32,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {wordmark ? (
                <img src={wordmark} height={W_H} width={Math.round(W_H * wordmarkAspect)} alt="" />
              ) : (
                <span style={{ fontFamily: DISPLAY, fontSize: 40, fontWeight: 800, color: PAPER }}>
                  Janice Pet Heaven
                </span>
              )}
              <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 3, color: "#8E8A82" }}>
                {domain.toUpperCase()}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
              <div
                style={{
                  display: "flex",
                  padding: "6px 14px",
                  borderRadius: 999,
                  border: `1px solid #7A4A3E`,
                }}
              >
                <Eyebrow color={TERRA_LIGHT}>{data.title}</Eyebrow>
              </div>
              <span style={{ fontFamily: DISPLAY, fontSize: 38, fontWeight: 700, color: PAPER, letterSpacing: 0.5 }}>
                {data.number}
              </span>
              <span style={{ fontSize: 15, color: "#A29D93" }}>
                {`${data.numberLabel} · ${data.date}`}
              </span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              height: 5,
              backgroundImage: `linear-gradient(90deg, ${TERRA}, ${TERRA_LIGHT} 45%, ${TEAL})`,
            }}
          />

          {/* ── Body ───────────────────────────────────────────────── */}
          <div style={{ display: "flex", flexDirection: "column", width: PAPER_W, padding: "40px 52px 48px", gap: 34 }}>
            {/* Status */}
            <div style={{ display: "flex", alignItems: "center" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "9px 18px",
                  borderRadius: 999,
                  background: tone.bg,
                }}
              >
                <div style={{ display: "flex", width: 9, height: 9, borderRadius: 9, background: tone.dot }} />
                <span style={{ fontSize: 15, fontWeight: 700, color: tone.fg }}>{data.status.label}</span>
              </div>
            </div>

            {/* Parties */}
            <div style={{ display: "flex", gap: 40 }}>
              <div style={{ display: "flex", flexDirection: "column", width: (CW - 40) / 2, gap: 6 }}>
                <Eyebrow>Billed to</Eyebrow>
                <span style={{ fontFamily: DISPLAY, fontSize: 28, fontWeight: 700, marginTop: 4 }}>
                  {data.billTo.name}
                </span>
                {[data.billTo.email, data.billTo.phone, ...(data.billTo.address ?? [])]
                  .filter((l): l is string => Boolean(l))
                  .map((l, i) => (
                    <span key={i} style={{ fontSize: 17, color: SOFT, wordBreak: "break-word" }}>
                      {l}
                    </span>
                  ))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", width: (CW - 40) / 2, gap: 6, alignItems: "flex-end" }}>
                <Eyebrow>From</Eyebrow>
                {from.map((l, i) =>
                  i === 0 ? (
                    <span key={i} style={{ fontFamily: DISPLAY, fontSize: 28, fontWeight: 700, marginTop: 4 }}>
                      {l}
                    </span>
                  ) : (
                    <span key={i} style={{ fontSize: 17, color: SOFT, textAlign: "right" }}>
                      {l}
                    </span>
                  ),
                )}
              </div>
            </div>

            {/* Puppy */}
            {data.puppy ? (
              <Bezel pad={22}>
                <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
                  {data.puppy.photo ? (
                    <img
                      src={data.puppy.photo}
                      width={PHOTO}
                      height={PHOTO}
                      style={{ borderRadius: 16, objectFit: "cover" }}
                      alt=""
                    />
                  ) : null}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                      width: factsW,
                    }}
                  >
                    <Eyebrow color={TERRA}>Your puppy</Eyebrow>
                    <span style={{ fontFamily: DISPLAY, fontSize: 44, fontWeight: 800, letterSpacing: -0.5 }}>
                      {data.puppy.name}
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", marginTop: 8 }}>
                      {data.puppy.facts.map((f, i) => (
                        <div
                          key={i}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            width: Math.floor(factsW / 2),
                            paddingTop: 6,
                            paddingBottom: 6,
                          }}
                        >
                          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, color: MUTED }}>
                            {f.label.toUpperCase()}
                          </span>
                          <span style={{ fontSize: 18, fontWeight: 600 }}>{f.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Bezel>
            ) : null}

            {/* Items */}
            <div style={{ display: "flex", flexDirection: "column", width: CW }}>
              <div
                style={{
                  display: "flex",
                  paddingBottom: 12,
                  borderBottom: `2px solid ${INK}`,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: 2,
                  color: MUTED,
                }}
              >
                <span style={{ display: "flex", width: Math.round(CW * 0.58) }}>DESCRIPTION</span>
                <span style={{ display: "flex", width: Math.round(CW * 0.1), justifyContent: "center" }}>QTY</span>
                <span style={{ display: "flex", width: Math.round(CW * 0.16), justifyContent: "flex-end" }}>PRICE</span>
                <span style={{ display: "flex", width: Math.round(CW * 0.16), justifyContent: "flex-end" }}>AMOUNT</span>
              </div>
              {data.lines.map((l, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    paddingTop: 18,
                    paddingBottom: 18,
                    borderBottom: `1px solid ${HAIR}`,
                    fontSize: 18,
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", width: Math.round(CW * 0.58), paddingRight: 20, gap: 3 }}>
                    <span style={{ fontWeight: 700 }}>{l.name}</span>
                    {l.detail ? <span style={{ fontSize: 15, color: MUTED }}>{l.detail}</span> : null}
                  </div>
                  <span style={{ display: "flex", width: Math.round(CW * 0.1), justifyContent: "center", color: SOFT }}>
                    {String(l.qty)}
                  </span>
                  <span style={{ display: "flex", width: Math.round(CW * 0.16), justifyContent: "flex-end", color: SOFT }}>
                    {l.unitCents == null ? "—" : money(l.unitCents)}
                  </span>
                  <span
                    style={{
                      display: "flex",
                      width: Math.round(CW * 0.16),
                      justifyContent: "flex-end",
                      textAlign: "right",
                      fontWeight: 700,
                      color: l.unitCents == null ? MUTED : INK,
                      fontSize: l.unitCents == null ? 15 : 18,
                    }}
                  >
                    {l.unitCents == null ? (l.amountLabel ?? "—") : money(l.unitCents * l.qty)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals + due */}
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <div style={{ display: "flex", flexDirection: "column", width: TOTALS_W, gap: 14 }}>
                <Rows rows={data.totals} width={TOTALS_W} />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    padding: "22px 26px",
                    borderRadius: 22,
                    background: INK,
                    gap: 4,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Eyebrow color="#C9C3B8">{data.due.label}</Eyebrow>
                    <span style={{ fontFamily: DISPLAY, fontSize: 44, fontWeight: 800, color: TERRA_LIGHT }}>
                      {money(data.due.cents)}
                    </span>
                  </div>
                  {data.due.caption ? (
                    <span style={{ display: "flex", width: TOTALS_W - 52, fontSize: 14, color: "#A29D93", lineHeight: 1.45 }}>
                      {data.due.caption}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Payment */}
            {data.payment ? (
              <Bezel inner={TEAL_SOFT} pad={28}>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: BEZEL_INNER(28) }}>
                    <Eyebrow color={TEAL}>How to pay</Eyebrow>
                    <span style={{ fontFamily: DISPLAY, fontSize: 22, fontWeight: 700, color: TEAL }}>
                      {data.payment.method}
                    </span>
                  </div>
                  <Rows rows={data.payment.rows} width={BEZEL_INNER(28)} valueWeight={800} />
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
                    {data.payment.steps.map((s, i) => (
                      <div key={i} style={{ display: "flex", gap: 12, fontSize: 15, color: SOFT, lineHeight: 1.45 }}>
                        <span
                          style={{
                            display: "flex",
                            flexShrink: 0,
                            width: 24,
                            height: 24,
                            borderRadius: 24,
                            alignItems: "center",
                            justifyContent: "center",
                            background: TEAL,
                            color: "#fff",
                            fontSize: 12,
                            fontWeight: 800,
                          }}
                        >
                          {String(i + 1)}
                        </span>
                        <span style={{ display: "flex", width: BEZEL_INNER(28) - 36 }}>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Bezel>
            ) : null}

            {/* Notes */}
            {data.notes.length ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Eyebrow>Good to know</Eyebrow>
                {data.notes.map((n, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, fontSize: 15, color: SOFT, lineHeight: 1.5 }}>
                    <div
                      style={{
                        display: "flex",
                        flexShrink: 0,
                        width: 6,
                        height: 6,
                        marginTop: 9,
                        borderRadius: 6,
                        background: TERRA,
                      }}
                    />
                    <span style={{ display: "flex", width: CW - 18 }}>{n}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* ── Footer ─────────────────────────────────────────────── */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "26px 52px 30px",
              borderTop: `1px solid ${HAIR}`,
              background: "#F7F2EA",
              borderBottomLeftRadius: 32,
              borderBottomRightRadius: 32,
            }}
          >
            <span style={{ fontFamily: DISPLAY, fontSize: 21, fontWeight: 700 }}>
              Thank you for choosing us.
            </span>
            <span style={{ fontSize: 14, color: MUTED }}>Questions? Reply right here in the chat.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
