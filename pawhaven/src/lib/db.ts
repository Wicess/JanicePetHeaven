import { PrismaClient } from "@prisma/client";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

/**
 * Send ordinary (non-transactional) queries over HTTP instead of a WebSocket.
 *
 * The WebSocket path was the source of intermittent page crashes: Neon closes
 * idle connections when the compute autosuspends, the pooled socket does not
 * notice, and the next query rejects with a `ws` ErrorEvent. An ErrorEvent is
 * not an Error, so Next.js could not serialise it and reported the useless
 * "[Error: [object Object]]" instead of anything actionable — while the
 * request itself hung for up to 50 seconds first.
 *
 * Over HTTP each query is a normal request, so a suspended compute produces a
 * clean retryable response rather than a dead socket. Transactions still use a
 * WebSocket, which is why the handlers below matter too.
 */
neonConfig.poolQueryViaFetch = true;

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
  pool: Pool | undefined;
};

/**
 * Turns whatever the driver threw into a real Error.
 *
 * WebSocket failures surface as DOM-style ErrorEvent objects with no message,
 * which propagate all the way to the React error boundary and get logged as
 * "[object Object]". Normalising here means a connection failure is legible in
 * the terminal and in Sentry, wherever it happened.
 */
function normalizeDbError(cause: unknown): Error {
  if (cause instanceof Error) return cause;

  const event = cause as {
    type?: string;
    message?: string;
    error?: unknown;
    clientVersion?: string;
  };

  const inner = event?.error;
  const detail =
    (inner instanceof Error ? inner.message : undefined) ??
    (event?.message || undefined) ??
    (event?.type ? `websocket ${event.type}` : undefined) ??
    "unknown driver failure";

  const error = new Error(
    `Database connection failed: ${detail}. ` +
      `This is usually the Neon compute suspending or a dropped socket — retrying normally succeeds.`,
  );
  error.name = "DatabaseConnectionError";
  error.cause = cause;
  return error;
}

const READ_OPERATIONS = new Set([
  "findUnique",
  "findUniqueOrThrow",
  "findFirst",
  "findFirstOrThrow",
  "findMany",
  "count",
  "aggregate",
  "groupBy",
]);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Is this the connection dropping, rather than the query being wrong?
 *
 * Neon suspends idle computes and the first query afterwards can fail while it
 * wakes. That failure is not a bug in the query, so retrying it is correct —
 * whereas retrying a genuine constraint violation just wastes time.
 */
function isTransient(cause: unknown): boolean {
  const text = [
    (cause as { name?: string })?.name,
    (cause as { message?: string })?.message,
    (cause as { code?: string })?.code,
    (cause as { constructor?: { name?: string } })?.constructor?.name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return [
    "fetch failed",
    "errorevent",
    "econnreset",
    "epipe",
    "etimedout",
    "socket hang up",
    "connection terminated",
    "connection closed",
    "server has closed the connection",
    "p1001", // Prisma: can't reach database server
    "p1017", // Prisma: server has closed the connection
  ].some((needle) => text.includes(needle));
}

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const pool = new Pool({
    connectionString,
    // Neon's free tier allows far fewer connections than the driver's default,
    // and a dev server with HMR can hold several pools at once.
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

  // Without this, an error on an idle pooled client is an unhandled rejection
  // that can take down the whole Node process rather than one request.
  pool.on("error", (err) => {
    console.error("[db] idle pool client error:", err?.message ?? err);
  });

  globalForPrisma.pool = pool;

  const adapter = new PrismaNeon(pool);
  const client = new PrismaClient({ adapter });

  return client.$extends({
    query: {
      async $allOperations({ args, query, operation }) {
        // Reads are idempotent, so a dropped connection can simply be retried.
        // Writes are not, so they fail fast rather than risk a double insert.
        const attempts = READ_OPERATIONS.has(operation) ? 3 : 1;

        for (let attempt = 1; ; attempt++) {
          try {
            return await query(args);
          } catch (cause) {
            if (attempt >= attempts || !isTransient(cause)) {
              throw normalizeDbError(cause);
            }
            // Neon wakes a suspended compute in well under a second.
            await sleep(attempt * 250);
          }
        }
      },
    },
  });
}

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
