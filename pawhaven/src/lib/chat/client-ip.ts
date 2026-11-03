import { isIP } from "node:net";

/**
 * The client's address in ONE spelling, used for blocking and nothing else.
 * The blocklist is exact-match, so "2001:DB8:0:0::1" and "2001:db8::1" must
 * compare equal, and an IPv4-mapped IPv6 address is the plain IPv4 one.
 */
export function normaliseIp(raw: string): string | null {
  let value = raw.trim().toLowerCase();
  if (value.startsWith("[") && value.endsWith("]")) value = value.slice(1, -1);
  if (value.startsWith("::ffff:") && isIP(value.slice(7)) === 4) value = value.slice(7);

  const family = isIP(value);
  if (family === 4) return value;
  if (family === 6) {
    try {
      return new URL(`http://[${value}]`).hostname.slice(1, -1);
    } catch {
      return null;
    }
  }
  return null;
}

/** Vercel sets x-forwarded-for itself, so its first entry is the client. */
export function clientIpFrom(headers: Pick<Headers, "get">): string | null {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const raw = forwarded || headers.get("x-real-ip")?.trim();
  return raw ? normaliseIp(raw) : null;
}
