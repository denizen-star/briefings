"use client";
import { useCommentDrawer } from "@/components/vault/VaultShell";

type Fitting = {
  id:         number;
  sort_order: number;
  notes:      string | null;
};

type VaultBriefReviewGridProps = {
  fittings:        Fitting[];
  token:           string;
  commentsAllowed: boolean;
};

export default function VaultBriefReviewGrid({
  fittings,
  token,
  commentsAllowed,
}: VaultBriefReviewGridProps) {
  const { openComments } = useCommentDrawer();

  if (fittings.length === 0) {
    return (
      <div
        style={{
          display:        "flex",
          alignItems:     "center",
          justifyContent: "center",
          minHeight:      "40vh",
          color:          "var(--color-text-muted)",
          fontSize:       "0.875rem",
        }}
      >
        No materials uploaded.
      </div>
    );
  }

  return (
    <div
      style={{
        padding:   "32px 24px",
        maxWidth:  "1200px",
        margin:    "0 auto",
      }}
    >
      <div
        style={{
          display:             "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap:                 "16px",
        }}
      >
        {fittings.map((fitting) => (
          <div
            key={fitting.id}
            style={{
              borderRadius: "var(--radius-card, 8px)",
              border:       "1px solid var(--color-border)",
              overflow:     "hidden",
              background:   "#ffffff",
            }}
          >
            {/* Image */}
            <div
              style={{
                position:   "relative",
                aspectRatio: "4/3",
                background: "var(--color-surface)",
                overflow:   "hidden",
              }}
            >
              <img
                src={`/api/vault/fittings/${fitting.id}/thumb?token=${encodeURIComponent(token)}`}
                alt={fitting.notes ?? `Image ${fitting.sort_order + 1}`}
                style={{
                  position:  "absolute",
                  inset:     0,
                  width:     "100%",
                  height:    "100%",
                  objectFit: "cover",
                }}
                loading="lazy"
              />
            </div>

            {/* Footer */}
            <div
              style={{
                padding:        "12px 14px",
                display:        "flex",
                alignItems:     "flex-start",
                justifyContent: "space-between",
                gap:            "8px",
                minHeight:      "44px",
              }}
            >
              {fitting.notes ? (
                <p
                  style={{
                    fontSize:   "0.8125rem",
                    color:      "var(--color-text-secondary)",
                    margin:     0,
                    lineHeight: 1.5,
                  }}
                >
                  {fitting.notes}
                </p>
              ) : (
                <span />
              )}

              {commentsAllowed && (
                <button
                  onClick={() =>
                    openComments({ type: "fitting", fittingId: fitting.id })
                  }
                  title="View comments"
                  style={{
                    flexShrink:     0,
                    width:          "28px",
                    height:         "28px",
                    display:        "flex",
                    alignItems:     "center",
                    justifyContent: "center",
                    borderRadius:   "6px",
                    border:         "1px solid var(--color-border)",
                    background:     "none",
                    cursor:         "pointer",
                    color:          "var(--color-text-muted)",
                  }}
                >
                  <svg
                    width="13"
                    height="13"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 0 1 .894-.506c2.687-.034 5.13-1.094 6.5-2.75.955-1.15 1.53-2.65 1.53-4.368 0-3.51-2.957-6.42-7.25-6.42C6.957 3.368 2.25 7.25 2.25 12.76Z"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
