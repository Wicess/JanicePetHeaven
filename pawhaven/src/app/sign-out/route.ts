import { NextResponse, type NextRequest } from "next/server";
import { destroySession } from "@/lib/auth";

async function handle(request: NextRequest) {
  await destroySession();
  return NextResponse.redirect(new URL("/", request.url));
}

export const GET = handle;
export const POST = handle;
