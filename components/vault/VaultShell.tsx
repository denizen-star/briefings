"use client";
import { useState, createContext, useContext } from "react";
import VaultTabNav, { type VaultTab } from "@/components/vault/VaultTabNav";
import VaultCommentDrawer, {
  type CommentTarget,
} from "@/components/vault/VaultCommentDrawer";
import AnalyticsTracker from "@/components/ui/AnalyticsTracker";
import { track } from "@/lib/analytics-client";

// ─── Comment context ──────────────────────────────────────────────────────────

type CommentContextValue = {
  openComments: (target: CommentTarget) => void;
  token:        string;
  projectId:    number;
};

export const CommentContext = createContext<CommentContextValue>({
  openComments: () => {},
  token:        "",
  projectId:    0,
});

export function useCommentDrawer() {
  return useContext(CommentContext);
}

// ─── Shell ────────────────────────────────────────────────────────────────────

type VaultShellProps = {
  token:                     string;
  projectId:                 number;
  title?:                    string | null;
  analyticsContext:          string;
  showStoryboard:            boolean;
  showBriefReview:           boolean;
  storyboardCommentsAllowed: boolean;
  fittingsCommentsAllowed:   boolean;
  initialTab:                VaultTab;
  storyboardSlot:            React.ReactNode;
  briefReviewSlot:           React.ReactNode;
};

export default function VaultShell({
  token,
  projectId,
  title,
  analyticsContext,
  showStoryboard,
  showBriefReview,
  storyboardCommentsAllowed,
  fittingsCommentsAllowed,
  initialTab,
  storyboardSlot,
  briefReviewSlot,
}: VaultShellProps) {
  const [activeTab,        setActiveTab]       = useState<VaultTab>(initialTab);
  const [drawerOpen,       setDrawerOpen]      = useState(false);
  const [commentTarget,    setCommentTarget]   = useState<CommentTarget | null>(null);
  const [drawerCanComment, setDrawerCanComment] = useState(false);

  function openComments(target: CommentTarget) {
    const can =
      target.type === "cell" ? storyboardCommentsAllowed : fittingsCommentsAllowed;
    setCommentTarget(target);
    setDrawerCanComment(can);
    setDrawerOpen(true);
  }

  function handleTabChange(tab: VaultTab) {
    setActiveTab(tab);
    track("tab_view", {
      _token:          token,
      article_context: `${analyticsContext}:${tab}`,
    });
  }

  const hasTabs = showStoryboard && showBriefReview;

  return (
    <CommentContext.Provider value={{ openComments, token, projectId }}>
      <AnalyticsTracker context={analyticsContext} token={token} />
      <div style={{ minHeight: "100dvh", background: "var(--color-background)" }}>
        {hasTabs && (
          <VaultTabNav
            activeTab={activeTab}
            onTabChange={handleTabChange}
            showStoryboard={showStoryboard}
            showBriefReview={showBriefReview}
            title={title}
          />
        )}

        <main>
          {activeTab === "storyboard" && showStoryboard && storyboardSlot}
          {activeTab === "brief-review" && showBriefReview && briefReviewSlot}
        </main>

        <VaultCommentDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          target={commentTarget}
          token={token}
          canComment={drawerCanComment}
        />
      </div>
    </CommentContext.Provider>
  );
}
