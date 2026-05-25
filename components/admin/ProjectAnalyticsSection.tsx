"use client";

import { useEffect, useState } from "react";

type Analytics = {
  totalViews:    number;
  uniqueSessions: number;
  byDevice:  { deviceType: string; count: number }[];
  byBrowser: { browser:    string; count: number }[];
  byDate:    { date:       string; count: number }[];
  scrollDepth: { depth: 25 | 50 | 75 | 100; count: number }[];
  byTab:     { tab: string; views: number }[];
};

export default function ProjectAnalyticsSection({ projectId }: { projectId: number }) {
  const [analytics, setAnalytics] = useState<Analytics | null | "loading">("loading");

  useEffect(() => {
    fetch(`/api/admin/analytics/vault?projectId=${projectId}`)
      .then((r) => r.json())
      .then((d) => setAnalytics(d.analytics ?? null))
      .catch(() => setAnalytics(null));
  }, [projectId]);

  if (analytics === "loading") {
    return (
      <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
        Loading…
      </p>
    );
  }

  if (!analytics) {
    return (
      <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
        No vault link published yet — analytics will appear once clients view this project.
      </p>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

      {/* Summary row */}
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
        <StatCard label="Total views"     value={analytics.totalViews} />
        <StatCard label="Unique sessions" value={analytics.uniqueSessions} />
      </div>

      {/* Views by date */}
      {analytics.byDate.length > 0 && (
        <div>
          <SectionLabel>Views by day</SectionLabel>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {analytics.byDate.slice(0, 14).map(({ date, count }) => (
              <div
                key={date}
                style={{
                  display:        "flex",
                  justifyContent: "space-between",
                  fontSize:       "0.8125rem",
                  color:          "var(--color-text-primary)",
                  padding:        "4px 0",
                  borderBottom:   "1px solid var(--color-border)",
                }}
              >
                <span>{date}</span>
                <span style={{ fontWeight: 500 }}>{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scroll depth */}
      {analytics.scrollDepth.some((s) => s.count > 0) && (
        <div>
          <SectionLabel>Scroll depth (unique sessions)</SectionLabel>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {analytics.scrollDepth.map(({ depth, count }) => (
              <StatCard key={depth} label={`${depth}%`} value={count} small />
            ))}
          </div>
        </div>
      )}

      {/* Tab views */}
      {analytics.byTab.length > 0 && (
        <div>
          <SectionLabel>Tab views</SectionLabel>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {analytics.byTab.map(({ tab, views }) => (
              <StatCard key={tab} label={tab} value={views} small />
            ))}
          </div>
        </div>
      )}

      {/* Device + browser */}
      <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
        {analytics.byDevice.length > 0 && (
          <div style={{ flex: "1 1 160px" }}>
            <SectionLabel>Device</SectionLabel>
            <SimpleList items={analytics.byDevice.map((d) => ({ label: d.deviceType, count: d.count }))} />
          </div>
        )}
        {analytics.byBrowser.length > 0 && (
          <div style={{ flex: "1 1 160px" }}>
            <SectionLabel>Browser</SectionLabel>
            <SimpleList items={analytics.byBrowser.map((b) => ({ label: b.browser, count: b.count }))} />
          </div>
        )}
      </div>

    </div>
  );
}

function StatCard({ label, value, small }: { label: string; value: number; small?: boolean }) {
  return (
    <div
      style={{
        background:   "var(--color-background)",
        border:       "1px solid var(--color-border)",
        borderRadius: "var(--radius-card, 8px)",
        padding:      small ? "10px 16px" : "16px 20px",
        minWidth:     small ? "80px" : "120px",
        textAlign:    "center",
      }}
    >
      <div
        style={{
          fontSize:   small ? "1.25rem" : "1.75rem",
          fontWeight: 700,
          color:      "var(--color-text-primary)",
          lineHeight: 1.1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize:   "0.6875rem",
          color:      "var(--color-text-muted)",
          marginTop:  "4px",
          fontWeight: 500,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        fontSize:      "0.6875rem",
        fontWeight:    600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color:         "var(--color-text-muted)",
        marginBottom:  "10px",
      }}
    >
      {children}
    </p>
  );
}

function SimpleList({ items }: { items: { label: string; count: number }[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      {items.map(({ label, count }) => (
        <div
          key={label}
          style={{
            display:        "flex",
            justifyContent: "space-between",
            fontSize:       "0.8125rem",
            color:          "var(--color-text-primary)",
            padding:        "3px 0",
          }}
        >
          <span style={{ textTransform: "capitalize" }}>{label}</span>
          <span style={{ fontWeight: 500, color: "var(--color-text-muted)" }}>{count}</span>
        </div>
      ))}
    </div>
  );
}
