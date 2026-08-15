import { headers } from "next/headers";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "@/lib/security-fields";

export { HONEYPOT_FIELD, TURNSTILE_FIELD };

// ─── Honeypot ──────────────────────────────────────────────────────────────

/** Returns true if the honeypot was triggered (i.e., the request is a bot). */
export function honeypotTripped(formData: FormData): boolean {
  const v = formData.get(HONEYPOT_FIELD);
  return typeof v === "string" && v.trim().length > 0;
}

export function honeypotTrippedValue(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

// ─── Turnstile (Cloudflare) ────────────────────────────────────────────────

const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Verifies a Turnstile token. If TURNSTILE_SECRET_KEY is not set we skip
 * verification (development), so the same code path works locally and in prod.
 */
export async function verifyTurnstile(
  token: string | null,
  ip: string,
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret,
        response: token,
        remoteip: ip,
      }),
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

// ─── Rate limit (Upstash) ──────────────────────────────────────────────────

type LimitWindow = "10s" | "1m" | "5m" | "10m" | "15m" | "1h";
type LimitKey = `${number}/${LimitWindow}`;

const limiters = new Map<LimitKey, Ratelimit>();
let cachedRedis: Redis | null = null;

function getRedis(): Redis | null {
  if (cachedRedis) return cachedRedis;
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return null;
  }
  cachedRedis = Redis.fromEnv();
  return cachedRedis;
}

const WINDOW_TO_DURATION: Record<
  LimitWindow,
  Parameters<typeof Ratelimit.slidingWindow>[1]
> = {
  "10s": "10 s",
  "1m": "1 m",
  "5m": "5 m",
  "10m": "10 m",
  "15m": "15 m",
  "1h": "1 h",
};

function getLimiter(max: number, window: LimitWindow): Ratelimit | null {
  const redis = getRedis();
  if (!redis) return null;
  const key: LimitKey = `${max}/${window}`;
  const cached = limiters.get(key);
  if (cached) return cached;
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(max, WINDOW_TO_DURATION[window]),
    prefix: `pawhaven:rl:${key}`,
    analytics: false,
  });
  limiters.set(key, limiter);
  return limiter;
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetAtMs: number;
}

export async function checkRateLimit(
  key: string,
  max: number,
  window: LimitWindow,
): Promise<RateLimitResult> {
  const limiter = getLimiter(max, window);
  if (!limiter) {
    return { ok: true, remaining: max, resetAtMs: 0 };
  }
  const result = await limiter.limit(key);
  return {
    ok: result.success,
    remaining: result.remaining,
    resetAtMs: result.reset,
  };
}

// ─── Combined guard ────────────────────────────────────────────────────────

export interface GuardConfig {
  /** Used as the rate-limit prefix (e.g. "contact", "donate"). */
  scope: string;
  /** Optional per-action rate-limit. Defaults to 10 per 10 minutes. */
  limit?: { max: number; window: LimitWindow };
  /** If true, require a Turnstile token (still skipped if no secret set). */
  requireTurnstile?: boolean;
}

export type GuardResult =
  | { ok: true }
  | { ok: false; reason: "honeypot" | "turnstile" | "rate-limit"; message: string };

async function getRequestIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "anonymous"
  );
}

export async function guardFormSubmission(
  formData: FormData,
  config: GuardConfig,
): Promise<GuardResult> {
  if (honeypotTripped(formData)) {
    return {
      ok: false,
      reason: "honeypot",
      message: "Submission blocked.",
    };
  }

  if (config.requireTurnstile !== false) {
    const token = formData.get(TURNSTILE_FIELD);
    const ip = await getRequestIp();
    const ok = await verifyTurnstile(
      typeof token === "string" ? token : null,
      ip,
    );
    if (!ok) {
      return {
        ok: false,
        reason: "turnstile",
        message: "Couldn't verify you're human — please refresh and try again.",
      };
    }
  }

  const ip = await getRequestIp();
  const limit = config.limit ?? { max: 10, window: "10m" };
  const result = await checkRateLimit(
    `${config.scope}:${ip}`,
    limit.max,
    limit.window,
  );
  if (!result.ok) {
    return {
      ok: false,
      reason: "rate-limit",
      message: "Too many submissions — give it a few minutes and try again.",
    };
  }

  return { ok: true };
}

/**
 * For non-FormData server actions (e.g. the multi-step apply form, which
 * sends a typed values object). Caller passes the honeypot + turnstile values
 * explicitly.
 */
export async function guardValues(
  honeypotValue: unknown,
  turnstileToken: string | null | undefined,
  config: GuardConfig,
): Promise<GuardResult> {
  if (honeypotTrippedValue(honeypotValue)) {
    return { ok: false, reason: "honeypot", message: "Submission blocked." };
  }

  if (config.requireTurnstile !== false) {
    const ip = await getRequestIp();
    const ok = await verifyTurnstile(turnstileToken ?? null, ip);
    if (!ok) {
      return {
        ok: false,
        reason: "turnstile",
        message: "Couldn't verify you're human — please refresh and try again.",
      };
    }
  }

  const ip = await getRequestIp();
  const limit = config.limit ?? { max: 10, window: "10m" };
  const result = await checkRateLimit(
    `${config.scope}:${ip}`,
    limit.max,
    limit.window,
  );
  if (!result.ok) {
    return {
      ok: false,
      reason: "rate-limit",
      message: "Too many submissions — give it a few minutes and try again.",
    };
  }

  return { ok: true };
}
