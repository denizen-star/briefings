import { NextRequest, NextResponse } from "next/server";
import { resolveVaultToken }         from "@/lib/vault-auth";
import { adminExec, DB_ENABLED }     from "@/lib/admin-db";

export async function POST(req: NextRequest) {
  if (!DB_ENABLED) return NextResponse.json({ ok: true }); // silently skip

  let body: Record<string, unknown>;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  // Validate vault token — prevents unauthenticated event spam
  const token  = typeof body.token === "string" ? body.token : null;
  const result = await resolveVaultToken(token);
  if ("error" in result) return result.error;

  const eventType = typeof body.eventType === "string" ? body.eventType.slice(0, 50) : null;
  if (!eventType) return NextResponse.json({ error: "Missing eventType" }, { status: 400 });

  const sessionId      = typeof body.sessionId      === "string" ? body.sessionId.slice(0, 64)    : null;
  const pageUrl        = typeof body.pageUrl        === "string" ? body.pageUrl.slice(0, 2000)    : null;
  const pageTitle      = typeof body.pageTitle      === "string" ? body.pageTitle.slice(0, 500)   : null;
  const referrer       = typeof body.referrer       === "string" ? body.referrer.slice(0, 2000)   : null;
  const articleContext = typeof body.articleContext === "string" ? body.articleContext.slice(0, 255) : null;
  const depthPercent   = typeof body.depthPercent   === "number" ? Math.round(body.depthPercent)  : null;
  const deviceInfo     = body.deviceInfo ? JSON.stringify(body.deviceInfo) : null;
  const extra          = body.extra      ? JSON.stringify(body.extra)      : null;

  const ipAddress =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    null;

  try {
    await adminExec(
      `INSERT INTO br_events
         (app_name, timestamp, event_type, page_url, page_title, referrer,
          session_id, ip_address, device_info, depth_percent, article_context, extra)
       VALUES ('BriefingsVault', NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [eventType, pageUrl, pageTitle, referrer, sessionId, ipAddress,
       deviceInfo, depthPercent, articleContext, extra]
    );
  } catch {
    // fire-and-forget — never surface DB errors to client
  }

  return NextResponse.json({ ok: true });
}
