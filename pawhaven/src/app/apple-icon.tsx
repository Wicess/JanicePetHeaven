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
          alignItems: "center",
          justifyContent: "center",
          background: "#FAF7F2",
          padding: 24,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#11110F",
            borderRadius: "50%",
            position: "relative",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "#FAF7F2",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              width: 42,
              height: 42,
              borderRadius: "50%",
              background: "#E2725B",
              border: "8px solid #11110F",
            }}
          />
        </div>
      </div>
    ),
    size,
  );
}
