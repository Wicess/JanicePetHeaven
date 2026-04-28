import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const startedAt = Date.now();
  try {
    const [pets, products, blogPosts] = await Promise.all([
      db.pet.count(),
      db.product.count(),
      db.blogPost.count(),
    ]);

    return NextResponse.json({
      ok: true,
      latencyMs: Date.now() - startedAt,
      counts: { pets, products, blogPosts },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "unknown",
      },
      { status: 500 },
    );
  }
}
