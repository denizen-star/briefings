export type DeviceInfo = {
  deviceType: string;
  os: string;
  browser: string;
  userAgent: string | null;
  language: string | null;
  timezone: string | null;
  platform: string | null;
  vendor: string | null;
  touchSupport: boolean;
  screen: { width: number; height: number; dpr: number };
  connection: {
    type: string | null;
    effectiveType: string | null;
    downlink: number | null;
  } | null;
  performance: { loadTime: number | null } | null;
};

function getDeviceType(ua: string): string {
  if (/tablet|ipad/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) {
    return "tablet";
  }
  if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(ua)) {
    return "mobile";
  }
  return "desktop";
}

function getOs(ua: string): string {
  if (/iphone|ipad|ipod/i.test(ua)) {
    const match = ua.match(/OS (\d+[_\d]*)/);
    return "iOS " + (match ? match[1].replace(/_/g, ".") : "");
  }
  if (/android/i.test(ua)) {
    const match = ua.match(/Android\s([\d.]+)/);
    return "Android " + (match ? match[1] : "");
  }
  if (/win/i.test(ua)) {
    return /Windows NT 10/.test(ua) ? "Windows 10/11" : "Windows";
  }
  if (/mac/i.test(ua) && !/iphone|ipad/i.test(ua)) {
    const match = ua.match(/Mac OS X ([\d_]+)/);
    return "macOS " + (match ? match[1].replace(/_/g, ".") : "");
  }
  if (/linux/i.test(ua)) {
    return "Linux";
  }
  return "Unknown";
}

function getBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return "Edge";
  if (/chrome|chromium/i.test(ua) && !/edge/i.test(ua)) return "Chrome";
  if (/firefox/i.test(ua)) return "Firefox";
  if (/safari/i.test(ua) && !/chrome/i.test(ua)) return "Safari";
  if (/opr\//i.test(ua)) return "Opera";
  if (/msie|trident/i.test(ua)) return "IE";
  return "Unknown";
}

function getConnection(): DeviceInfo["connection"] {
  if (typeof navigator === "undefined") return null;
  try {
    const conn =
      (navigator as Navigator & { connection?: unknown; mozConnection?: unknown; webkitConnection?: unknown })
        .connection ??
      (navigator as Navigator & { mozConnection?: unknown }).mozConnection ??
      (navigator as Navigator & { webkitConnection?: unknown }).webkitConnection;
    if (!conn || typeof conn !== "object") return null;
    const c = conn as { type?: string; effectiveType?: string; downlink?: number };
    return {
      type: c.type ?? null,
      effectiveType: c.effectiveType ?? null,
      downlink: c.downlink != null ? c.downlink : null,
    };
  } catch {
    return null;
  }
}

function getPerformance(): DeviceInfo["performance"] {
  if (typeof window === "undefined") return null;
  try {
    const perf = window.performance;
    const timing = perf?.timing as { loadEventEnd?: number; navigationStart?: number } | undefined;
    if (!timing) return null;
    const loadTime = (timing.loadEventEnd ?? 0) - (timing.navigationStart ?? 0);
    return { loadTime: loadTime > 0 ? loadTime : null };
  } catch {
    return null;
  }
}

export function collectDeviceData(): DeviceInfo | null {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return null;
  }

  const ua         = navigator.userAgent || "";
  const deviceType = getDeviceType(ua);
  const os         = getOs(ua);
  const browser    = getBrowser(ua);

  let timezone: string | null = null;
  try {
    if (typeof Intl !== "undefined" && Intl.DateTimeFormat) {
      timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    }
  } catch {
    // ignore
  }

  return {
    deviceType,
    os,
    browser,
    userAgent: ua || null,
    language:  navigator.language || null,
    timezone,
    platform:  navigator.platform || null,
    vendor:    navigator.vendor || null,
    touchSupport: "ontouchstart" in window || (navigator.maxTouchPoints ?? 0) > 0,
    screen: {
      width:  typeof screen !== "undefined" ? screen.width : 0,
      height: typeof screen !== "undefined" ? screen.height : 0,
      dpr:    typeof window !== "undefined" ? window.devicePixelRatio ?? 1 : 1,
    },
    connection:  getConnection(),
    performance: getPerformance(),
  };
}
