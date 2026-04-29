import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#FAF7F2",
          borderRadius: 14,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Wolf head — outline ring (achieved via two stacked discs) */}
        <div
          style={{
            position: "absolute",
            top: 8,
            left: 18,
            width: 28,
            height: 22,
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
            top: 4,
            left: 18,
            width: 8,
            height: 12,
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
            top: 4,
            right: 18,
            width: 8,
            height: 12,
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
            bottom: 18,
            left: 6,
            width: 52,
            height: 6,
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
            bottom: 8,
            left: 4,
            width: 56,
            height: 8,
            background: "#0E4B57",
            borderRadius: 999,
            transform: "rotate(-8deg)",
            display: "flex",
          }}
        />
      </div>
    ),
    size,
  );
}
