"use client";

import { collectDeviceData } from "@/lib/deviceCollector";

const SESSION_KEY = "br_session_id";

function getSessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return "unknown";
  }
}

export function track(
  eventType: string,
  extra?: Record<string, unknown>
): void {
  if (typeof window === "undefined") return;

  const token          = typeof extra?.["_token"]          === "string" ? extra["_token"] as string        : null;
  const articleContext = typeof extra?.["article_context"] === "string" ? extra["article_context"] as string : null;
  const depthPercent   = typeof extra?.["depth_percent"]   === "number" ? extra["depth_percent"] as number   : null;

  // Build extra without internal routing keys
  const rest: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(extra ?? {})) {
    if (k !== "_token" && k !== "article_context" && k !== "depth_percent") rest[k] = v;
  }

  const payload = {
    eventType,
    token,
    sessionId:      getSessionId(),
    pageUrl:        window.location.href,
    pageTitle:      document.title,
    referrer:       document.referrer || null,
    deviceInfo:     collectDeviceData(),
    articleContext,
    depthPercent,
    extra: Object.keys(rest).length > 0 ? rest : null,
  };

  // fire-and-forget
  fetch("/api/analytics/event", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
}
