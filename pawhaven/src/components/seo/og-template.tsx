/* eslint-disable @next/next/no-img-element */
// Shared layout for ImageResponse-based OG images. Keep CSS to flex,
// background colors, padding, fontSize, and color — that's what next/og supports.

import * as React from "react";
import { KENNEL } from "@/lib/kennel";
import { MARK_ASPECT, MARK_DATA_URI, WORDMARK_ASPECT, WORDMARK_DATA_URI } from "@/components/brand/brand-data-uri";

/**
 * next/og cannot decode WebP, and every catalogue photo is a WebP in R2.
 * Fetch it and re-encode as a JPEG cropped to the card's photo panel, inlined
 * as a data URI. Returns null on any failure so the card still renders,
 * just without the photo.
 */
export async function ogPhoto(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const sharp = (await import("sharp")).default;
    const jpeg = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(1080, 1260, { fit: "cover", position: "attention" })
      .jpeg({ quality: 85 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

/** The puppy mark, inlined: next/og can't fetch /public at render time. */
export function OgBrandMark({ size = 64 }: { size?: number }) {
  return <img src={MARK_DATA_URI} width={Math.round(size * MARK_ASPECT)} height={size} alt="" />;
}

/** The script wordmark, inlined for the same reason. */
export function OgWordmark({ height = 64 }: { height?: number }) {
  return <img src={WORDMARK_DATA_URI} width={Math.round(height * WORDMARK_ASPECT)} height={height} alt={KENNEL.name} />;
}

export const OG_SIZE = { width: 1200, height: 630 } as const;

interface Props {
  eyebrow: string;
  title: string;
  badge?: string;
  metaLine?: string;
  imageUrl?: string | null;
}

export function OgTemplate({
  eyebrow,
  title,
  badge,
  metaLine,
  imageUrl,
}: Props) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#FAF7F2",
        position: "relative",
      }}
    >
      {imageUrl ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            width: 540,
            display: "flex",
          }}
        >
          <img
            src={imageUrl}
            alt=""
            width={540}
            height={630}
            style={{ width: 540, height: 630, objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 200,
              // rgba, not "transparent": the renderer interpolates through
              // transparent black and paints a grey band.
              background:
                "linear-gradient(to right, #FAF7F2, rgba(250,247,242,0))",
            }}
          />
        </div>
      ) : null}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          padding: 64,
          width: imageUrl ? 720 : "100%",
          height: "100%",
          position: "relative",
        }}
      >
        {/* Brand: the haloed puppy mark and the script wordmark. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <OgBrandMark size={84} />
          <OgWordmark height={76} />
        </div>

        {/* Eyebrow */}
        <div
          style={{
            marginTop: "auto",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              background: "#E2725B",
            }}
          />
          <div
            style={{
              fontSize: 18,
              fontWeight: 500,
              color: "#5C5A53",
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </div>
        </div>

        {/* Title */}
        <div
          style={{
            marginTop: 24,
            fontSize: 84,
            lineHeight: 1,
            letterSpacing: -2,
            color: "#11110F",
            fontWeight: 600,
            display: "flex",
            maxWidth: imageUrl ? 600 : 1000,
          }}
        >
          {title}
        </div>

        {/* Meta line */}
        <div
          style={{
            marginTop: 32,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          {badge ? (
            <div
              style={{
                display: "flex",
                fontSize: 18,
                color: "#FAF7F2",
                background: "#11110F",
                padding: "8px 18px",
                borderRadius: 999,
                letterSpacing: 0.5,
                flexShrink: 0,
                whiteSpace: "nowrap",
              }}
            >
              {badge}
            </div>
          ) : null}
          {metaLine ? (
            <div
              style={{
                fontSize: 22,
                color: "#5C5A53",
                display: "flex",
              }}
            >
              {metaLine}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
