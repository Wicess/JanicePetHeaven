/**
 * The Janice Pet Heaven mark: a paw on a teal tile, its main pad drawn as a
 * heart, under a small halo — the "heaven" in the name.
 *
 * Plain SVG with no hooks or classes so the same artwork renders in the
 * header (React), the favicon/app icon and the share cards (next/og's
 * ImageResponse), and as public/brand/janicepetheaven-mark.svg.
 */
export const BRAND_COLORS = {
  tile: "#1F6A78", // teal
  pad: "#E2725B", // terracotta
  halo: "#F2C57C", // soft gold
  toe: "#FCFAF6", // cream-50
  ink: "#11110F",
} as const;

export function PawMark({
  size = 48,
  rounded = true,
  title,
}: {
  size?: number;
  /** Square tile for maskable/app icons, which the OS rounds itself. */
  rounded?: boolean;
  title?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect width="48" height="48" rx={rounded ? 13 : 0} fill={BRAND_COLORS.tile} />
      <ellipse cx="24" cy="6.6" rx="8" ry="2.1" fill="none" stroke={BRAND_COLORS.halo} strokeWidth="1.7" />
      <g transform="translate(0 2.6)">
      <ellipse cx="12.6" cy="20.6" rx="3" ry="3.8" transform="rotate(-24 12.6 20.6)" fill={BRAND_COLORS.toe} />
      <ellipse cx="19.2" cy="13.4" rx="3.2" ry="4" transform="rotate(-8 19.2 13.4)" fill={BRAND_COLORS.toe} />
      <ellipse cx="28.8" cy="13.4" rx="3.2" ry="4" transform="rotate(8 28.8 13.4)" fill={BRAND_COLORS.toe} />
      <ellipse cx="35.4" cy="20.6" rx="3" ry="3.8" transform="rotate(24 35.4 20.6)" fill={BRAND_COLORS.toe} />
      <path
        d="M24 37.6C18.4 33.6 15 30.1 15 26.5 15 23.9 17 22 19.5 22c1.9 0 3.4 1 4.5 2.8 1.1-1.8 2.6-2.8 4.5-2.8 2.5 0 4.5 1.9 4.5 4.5 0 3.6-3.4 7.1-9 11.1Z"
        fill={BRAND_COLORS.pad}
      />
      </g>
    </svg>
  );
}
