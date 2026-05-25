import { NextResponse } from "next/server";
import { SESSION_COOKIE, clearSessionCookie } from "@/lib/admin-auth";

export async function POST() {
  return new NextResponse(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie":   clearSessionCookie(),
    },
  });
}

// Silence unused import warning — SESSION_COOKIE used for clarity
void SESSION_COOKIE;
