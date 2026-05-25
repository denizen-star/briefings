export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { adminQuery, DB_ENABLED } from "@/lib/admin-db";

export async function POST(req: NextRequest) {
  if (!DB_ENABLED) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const { token, password } = body ?? {};

  if (!token || !password) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  type Row = { password_hash: string | null; expires_at: string };
  const rows = await adminQuery<Row>(
    "SELECT password_hash, expires_at FROM br_vault_links WHERE token = ? LIMIT 1",
    [token]
  );

  if (rows.length === 0) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const link = rows[0];

  if (new Date(link.expires_at) < new Date()) {
    return NextResponse.json({ error: "Link expired" }, { status: 410 });
  }

  if (!link.password_hash) {
    return NextResponse.json({ error: "No password required" }, { status: 400 });
  }

  const valid = await bcrypt.compare(password, link.password_hash);
  if (!valid) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  const expiryMs  = new Date(link.expires_at).getTime() - Date.now();
  const maxAge    = Math.max(0, Math.floor(expiryMs / 1000));

  const res = NextResponse.json({ ok: true });
  res.cookies.set(`br_vault_${token}`, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure:   process.env.NODE_ENV === "production",
    path:     `/vault/${token}`,
    maxAge,
  });
  return res;
}
