/**
 * GET /api/admin/analytics/vault?projectId=N
 *
 * Returns aggregated client activity for the vault link belonging to a project.
 * Queries br_events filtered by the vault URL token.
 */

import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest }            from "@/lib/admin-auth";
import { adminQuery, DB_ENABLED, toJsonString } from "@/lib/admin-db";

type RawEvent = {
  event_type:      string;
  session_id:      string | null;
  timestamp:       string;
  device_info:     unknown;
  depth_percent:   number | null;
  article_context: string | null;
};

type DeviceData = { deviceType?: string; browser?: string };

function parseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}

function tabFromCtx(ctx: string | null): string | null {
  if (!ctx) return null;
  const idx = ctx.lastIndexOf(":");
  return idx !== -1 ? ctx.slice(idx + 1) : null;
}

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!DB_ENABLED) {
    return NextResponse.json({ analytics: null });
  }

  const projectIdRaw = req.nextUrl.searchParams.get("projectId");
  const projectId    = projectIdRaw ? parseInt(projectIdRaw, 10) : NaN;
  if (isNaN(projectId)) {
    return NextResponse.json({ error: "Invalid projectId" }, { status: 400 });
  }

  // Resolve vault token for this project
  let linkRows: { token: string }[];
  try {
    linkRows = await adminQuery<{ token: string }>(
      `SELECT token FROM br_vault_links WHERE project_id = ? LIMIT 1`,
      [projectId]
    );
  } catch {
    return NextResponse.json({ analytics: null });
  }

  if (linkRows.length === 0) {
    return NextResponse.json({ analytics: null });
  }

  const token = linkRows[0].token;

  // Fetch events
  let events: RawEvent[];
  try {
    events = await adminQuery<RawEvent>(
      `SELECT event_type, session_id, timestamp, device_info,
              depth_percent, article_context
       FROM br_events
       WHERE page_url LIKE ?
       ORDER BY timestamp DESC
       LIMIT 1000`,
      [`%/vault/${token}%`]
    );
  } catch {
    return NextResponse.json({ analytics: null });
  }

  const emptyAnalytics = {
    totalViews:       0,
    uniqueSessions:   0,
    byDevice:         [] as { deviceType: string; count: number }[],
    byBrowser:        [] as { browser: string; count: number }[],
    byDate:           [] as { date: string; count: number }[],
    scrollDepth:      [] as { depth: 25 | 50 | 75 | 100; count: number }[],
    byTab:            [] as { tab: string; views: number }[],
  };

  if (events.length === 0) {
    return NextResponse.json({ analytics: emptyAnalytics });
  }

  const pageViews   = events.filter((e) => e.event_type === "page_view");
  const scrollEvts  = events.filter((e) => e.event_type === "scroll_depth");
  const tabEvents   = events.filter((e) => e.event_type === "tab_view");

  const totalViews     = pageViews.length;
  const uniqueSessions = new Set(pageViews.map((e) => e.session_id).filter(Boolean)).size;

  // By device type
  const deviceMap = new Map<string, number>();
  for (const e of pageViews) {
    const dev  = parseJson<DeviceData>(toJsonString(e.device_info));
    const type = dev?.deviceType ?? "unknown";
    deviceMap.set(type, (deviceMap.get(type) ?? 0) + 1);
  }
  const byDevice = Array.from(deviceMap.entries())
    .map(([deviceType, count]) => ({ deviceType, count }))
    .sort((a, b) => b.count - a.count);

  // By browser
  const browserMap = new Map<string, number>();
  for (const e of pageViews) {
    const dev     = parseJson<DeviceData>(toJsonString(e.device_info));
    const browser = dev?.browser ?? "Unknown";
    browserMap.set(browser, (browserMap.get(browser) ?? 0) + 1);
  }
  const byBrowser = Array.from(browserMap.entries())
    .map(([browser, count]) => ({ browser, count }))
    .sort((a, b) => b.count - a.count);

  // By date (calendar day, page_views only)
  const dateMap = new Map<string, number>();
  for (const e of pageViews) {
    const raw  = e.timestamp ? String(e.timestamp) : null;
    const date = raw ? raw.slice(0, 10) : null;
    if (!date) continue;
    dateMap.set(date, (dateMap.get(date) ?? 0) + 1);
  }
  const byDate = Array.from(dateMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => b.date.localeCompare(a.date));

  // Overall scroll depth — distinct sessions per threshold
  const depthSessions = new Map<number, Set<string>>([
    [25, new Set()], [50, new Set()], [75, new Set()], [100, new Set()],
  ]);
  for (const e of scrollEvts) {
    const d = e.depth_percent != null ? Number(e.depth_percent) : null;
    if (d === 25 || d === 50 || d === 75 || d === 100) {
      if (e.session_id) depthSessions.get(d)!.add(e.session_id);
    }
  }
  const scrollDepth = [25, 50, 75, 100].map((depth) => ({
    depth: depth as 25 | 50 | 75 | 100,
    count: depthSessions.get(depth)?.size ?? 0,
  }));

  // Tab views
  const tabViewMap = new Map<string, number>();
  for (const e of tabEvents) {
    const tab = tabFromCtx(e.article_context);
    if (!tab) continue;
    tabViewMap.set(tab, (tabViewMap.get(tab) ?? 0) + 1);
  }
  const byTab = Array.from(tabViewMap.entries())
    .map(([tab, views]) => ({ tab, views }))
    .sort((a, b) => b.views - a.views);

  return NextResponse.json({
    analytics: {
      totalViews,
      uniqueSessions,
      byDevice,
      byBrowser,
      byDate,
      scrollDepth,
      byTab,
    },
  });
}
