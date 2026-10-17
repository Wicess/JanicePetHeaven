import { ImageResponse } from "next/og";
import { PawMark } from "@/components/brand/paw-mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function AppleIcon() {
  // Same artwork as the header logo. Apple rounds its own icons, so that
  // tile is square.
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex" }}>
        <PawMark size={180} rounded={false} />
      </div>
    ),
    { ...size },
  );
}
