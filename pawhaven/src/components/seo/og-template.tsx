/* eslint-disable @next/next/no-img-element */
// Shared layout for ImageResponse-based OG images. Keep CSS to flex,
// background colors, padding, fontSize, and color — that's what next/og supports.

import * as React from "react";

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
              background: "linear-gradient(to right, #FAF7F2, transparent)",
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
        {/* Logo wordmark */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 78,
              height: 56,
              display: "flex",
              position: "relative",
            }}
          >
            {/* Wolf head outline ring */}
            <div
              style={{
                position: "absolute",
                top: 8,
                left: 22,
                width: 36,
                height: 28,
                borderRadius: "50% 50% 45% 45%",
                background: "transparent",
                border: "3px solid #0E4B57",
                display: "flex",
              }}
            />
            {/* Left ear */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 22,
                width: 11,
                height: 16,
                background: "#0E4B57",
                borderRadius: "50% 30% 40% 40%",
                transform: "rotate(-14deg)",
                display: "flex",
              }}
            />
            {/* Right ear */}
            <div
              style={{
                position: "absolute",
                top: 0,
                right: 22,
                width: 11,
                height: 16,
                background: "#0E4B57",
                borderRadius: "30% 50% 40% 40%",
                transform: "rotate(14deg)",
                display: "flex",
              }}
            />
            {/* Terracotta swoosh */}
            <div
              style={{
                position: "absolute",
                bottom: 14,
                left: 4,
                width: 70,
                height: 7,
                background: "#E2725B",
                borderRadius: 999,
                transform: "rotate(-6deg)",
                display: "flex",
              }}
            />
            {/* Teal swoosh */}
            <div
              style={{
                position: "absolute",
                bottom: 2,
                left: 0,
                width: 76,
                height: 10,
                background: "#0E4B57",
                borderRadius: 999,
                transform: "rotate(-8deg)",
                display: "flex",
              }}
            />
          </div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 700,
              letterSpacing: -0.5,
              display: "flex",
            }}
          >
            <span style={{ color: "#0E4B57" }}>Adopt</span>
            <span style={{ color: "#E2725B" }}>Sphere</span>
          </div>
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
