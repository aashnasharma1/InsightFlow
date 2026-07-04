import { NextResponse } from "next/server";

// Public, unauthenticated liveness probe.
export function GET() {
  return NextResponse.json({ status: "ok" });
}
