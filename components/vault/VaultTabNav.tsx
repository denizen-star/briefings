"use client";
import { motion } from "framer-motion";

export type VaultTab = "storyboard" | "brief-review";

const TAB_LABELS: Record<VaultTab, string> = {
  "storyboard":   "Storyboard",
  "brief-review": "Brief Review",
};

type VaultTabNavProps = {
  activeTab:       VaultTab;
  onTabChange:     (tab: VaultTab) => void;
  showStoryboard:  boolean;
  showBriefReview: boolean;
  title?:          string | null;
};

export default function VaultTabNav({
  activeTab,
  onTabChange,
  showStoryboard,
  showBriefReview,
  title,
}: VaultTabNavProps) {
  const tabs: VaultTab[] = [];
  if (showStoryboard)  tabs.push("storyboard");
  if (showBriefReview) tabs.push("brief-review");

  return (
    <nav
      style={{
        position:            "sticky",
        top:                 0,
        zIndex:              40,
        height:              "var(--nav-height, 56px)",
        background:          "rgba(255,255,255,0.92)",
        backdropFilter:      "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom:        "1px solid var(--color-border)",
        display:             "flex",
        alignItems:          "center",
        gap:                 "8px",
        paddingLeft:         "20px",
        paddingRight:        "20px",
      }}
    >
      {/* Logo mark + title */}
      <div
        style={{
          display:    "flex",
          alignItems: "center",
          gap:        "8px",
          marginRight: "12px",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width:        "18px",
            height:       "18px",
            borderRadius: "4px",
            background:   "var(--color-accent)",
            flexShrink:   0,
          }}
        />
        {title && (
          <span
            style={{
              fontSize:     "0.8125rem",
              fontWeight:   600,
              color:        "var(--color-text-primary)",
              maxWidth:     "200px",
              overflow:     "hidden",
              textOverflow: "ellipsis",
              whiteSpace:   "nowrap",
            }}
          >
            {title}
          </span>
        )}
      </div>

      {/* Tabs */}
      {tabs.length > 1 && (
        <div
          style={{
            display:    "flex",
            alignItems: "stretch",
            height:     "100%",
            gap:        "2px",
          }}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => onTabChange(tab)}
                style={{
                  position:   "relative",
                  padding:    "0 14px",
                  fontSize:   "0.8125rem",
                  fontWeight: active ? 600 : 400,
                  color:      active ? "var(--color-text-primary)" : "var(--color-text-muted)",
                  background: "none",
                  border:     "none",
                  cursor:     "pointer",
                  height:     "100%",
                  display:    "flex",
                  alignItems: "center",
                  transition: "color 0.15s",
                }}
              >
                {TAB_LABELS[tab]}
                {active && (
                  <motion.div
                    layoutId="vault-tab-indicator"
                    style={{
                      position:     "absolute",
                      bottom:       0,
                      left:         6,
                      right:        6,
                      height:       "2px",
                      background:   "var(--color-accent)",
                      borderRadius: "2px 2px 0 0",
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </nav>
  );
}
