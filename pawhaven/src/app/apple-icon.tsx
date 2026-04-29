import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#FAF7F2",
          borderRadius: 38,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Wolf head outline ring */}
        <div
          style={{
            position: "absolute",
            top: 30,
            left: 50,
            width: 80,
            height: 64,
            borderRadius: "50% 50% 45% 45%",
            background: "transparent",
            border: "8px solid #0E4B57",
            display: "flex",
          }}
        />
        {/* Left ear */}
        <div
          style={{
            position: "absolute",
            top: 16,
            left: 50,
            width: 22,
            height: 32,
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
            top: 16,
            right: 50,
            width: 22,
            height: 32,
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
            bottom: 52,
            left: 18,
            width: 144,
            height: 16,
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
            bottom: 24,
            left: 12,
            width: 156,
            height: 22,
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
