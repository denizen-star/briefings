"use client";

import { useEffect } from "react";
import { track }     from "@/lib/analytics-client";

export default function AnalyticsTracker({
  context,
  token,
}: {
  context: string;
  token:   string;
}) {
  useEffect(() => {
    const startTime = Date.now();

    track("page_view", { _token: token, article_context: context });

    const THRESHOLDS = [25, 50, 75, 100] as const;
    const fired      = new Set<number>();

    function onScroll() {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const max = scrollHeight - clientHeight;
      if (max <= 0) return;
      const pct = Math.round((scrollTop / max) * 100);
      for (const t of THRESHOLDS) {
        if (pct >= t && !fired.has(t)) {
          fired.add(t);
          track("scroll_depth", { _token: token, article_context: context, depth_percent: t });
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll(); // check current position immediately

    return () => {
      window.removeEventListener("scroll", onScroll);
      track("page_exit", {
        _token:          token,
        article_context: context,
        time_on_page:    Math.round((Date.now() - startTime) / 1000),
      });
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
