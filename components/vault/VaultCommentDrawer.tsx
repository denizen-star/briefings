"use client";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

export type CommentTarget =
  | { type: "cell";    projectId: number; cellIndex: number }
  | { type: "fitting"; fittingId: number };

type Comment = {
  id:         number;
  body:       string;
  is_admin:   boolean;
  created_at: string;
};

type VaultCommentDrawerProps = {
  isOpen:     boolean;
  onClose:    () => void;
  target:     CommentTarget | null;
  token:      string;
  canComment: boolean;
};

function targetKey(t: CommentTarget | null): string {
  if (!t) return "";
  return t.type === "cell"
    ? `cell-${t.projectId}-${t.cellIndex}`
    : `fitting-${t.fittingId}`;
}

function commentUrl(t: CommentTarget): string {
  return t.type === "cell"
    ? `/api/vault/projects/${t.projectId}/cells/${t.cellIndex}/comments`
    : `/api/vault/fittings/${t.fittingId}/comments`;
}

export default function VaultCommentDrawer({
  isOpen,
  onClose,
  target,
  token,
  canComment,
}: VaultCommentDrawerProps) {
  const [comments,    setComments]    = useState<Comment[]>([]);
  const [body,        setBody]        = useState("");
  const [loading,     setLoading]     = useState(false);
  const [submitting,  setSubmitting]  = useState(false);
  const [loadedKey,   setLoadedKey]   = useState("");

  const currentKey = targetKey(target);

  useEffect(() => {
    if (!isOpen || !target || currentKey === loadedKey) return;
    setComments([]);
    setLoading(true);
    fetch(commentUrl(target), { headers: { "x-vault-token": token } })
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Comment[]) => {
        setComments(data);
        setLoadedKey(currentKey);
      })
      .catch(() => setComments([]))
      .finally(() => setLoading(false));
  }, [isOpen, currentKey, loadedKey, target, token]);

  async function postComment(e: React.FormEvent) {
    e.preventDefault();
    if (!target || !body.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(commentUrl(target), {
        method:  "POST",
        headers: { "Content-Type": "application/json", "x-vault-token": token },
        body:    JSON.stringify({ body }),
      });
      if (res.ok) {
        const created: Comment = await res.json();
        setComments((prev) => [...prev, created]);
        setBody("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{
              position:   "fixed",
              inset:      0,
              zIndex:     49,
              background: "rgba(0,0,0,0.1)",
            }}
          />

          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            style={{
              position:      "fixed",
              top:           0,
              right:         0,
              bottom:        0,
              width:         "380px",
              maxWidth:      "100vw",
              zIndex:        50,
              background:    "#ffffff",
              borderLeft:    "1px solid var(--color-border)",
              display:       "flex",
              flexDirection: "column",
              boxShadow:     "-4px 0 24px rgba(0,0,0,0.07)",
            }}
          >
            {/* Header */}
            <div
              style={{
                padding:        "16px 20px",
                borderBottom:   "1px solid var(--color-border)",
                display:        "flex",
                alignItems:     "center",
                justifyContent: "space-between",
                flexShrink:     0,
              }}
            >
              <span
                style={{
                  fontSize:   "0.875rem",
                  fontWeight: 600,
                  color:      "var(--color-text-primary)",
                }}
              >
                Comments
              </span>
              <button
                onClick={onClose}
                aria-label="Close comments"
                style={{
                  width:          "28px",
                  height:         "28px",
                  display:        "flex",
                  alignItems:     "center",
                  justifyContent: "center",
                  borderRadius:   "6px",
                  border:         "none",
                  background:     "none",
                  cursor:         "pointer",
                  color:          "var(--color-text-muted)",
                  fontSize:       "0.875rem",
                }}
              >
                ✕
              </button>
            </div>

            {/* Thread */}
            <div
              style={{
                flex:          1,
                overflowY:     "auto",
                padding:       "16px 20px",
                display:       "flex",
                flexDirection: "column",
                gap:           "10px",
              }}
            >
              {loading ? (
                <p
                  style={{
                    fontSize:   "0.75rem",
                    color:      "var(--color-text-muted)",
                    textAlign:  "center",
                    paddingTop: "32px",
                  }}
                >
                  Loading…
                </p>
              ) : comments.length === 0 ? (
                <p
                  style={{
                    fontSize:   "0.75rem",
                    color:      "var(--color-text-muted)",
                    textAlign:  "center",
                    paddingTop: "32px",
                  }}
                >
                  No comments yet.{canComment ? " Be the first." : ""}
                </p>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display:        "flex",
                      justifyContent: c.is_admin ? "flex-start" : "flex-end",
                    }}
                  >
                    <div
                      style={{
                        maxWidth:     "82%",
                        padding:      "8px 12px",
                        borderRadius: c.is_admin
                          ? "4px 12px 12px 12px"
                          : "12px 4px 12px 12px",
                        background: c.is_admin
                          ? "var(--color-surface)"
                          : "var(--color-accent-subtle)",
                        border: `1px solid ${
                          c.is_admin
                            ? "var(--color-border)"
                            : "var(--color-accent)"
                        }`,
                      }}
                    >
                      <p
                        style={{
                          fontSize:  "0.8125rem",
                          color:     "var(--color-text-primary)",
                          margin:    0,
                          lineHeight: 1.5,
                        }}
                      >
                        {c.body}
                      </p>
                      <time
                        style={{
                          fontSize:   "0.6875rem",
                          color:      "var(--color-text-muted)",
                          display:    "block",
                          marginTop:  "4px",
                        }}
                      >
                        {new Date(c.created_at).toLocaleString()}
                      </time>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input */}
            {canComment && (
              <form
                onSubmit={postComment}
                style={{
                  borderTop:  "1px solid var(--color-border)",
                  padding:    "12px 20px",
                  display:    "flex",
                  gap:        "8px",
                  flexShrink: 0,
                }}
              >
                <input
                  type="text"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Add a comment…"
                  style={{
                    flex:         1,
                    padding:      "8px 12px",
                    borderRadius: "8px",
                    border:       "1px solid var(--color-border)",
                    fontSize:     "0.8125rem",
                    color:        "var(--color-text-primary)",
                    background:   "#ffffff",
                    outline:      "none",
                  }}
                />
                <button
                  type="submit"
                  disabled={submitting || !body.trim()}
                  style={{
                    padding:      "8px 14px",
                    borderRadius: "8px",
                    background:   "var(--color-accent)",
                    color:        "#ffffff",
                    fontSize:     "0.8125rem",
                    fontWeight:   500,
                    border:       "none",
                    cursor:       submitting || !body.trim() ? "not-allowed" : "pointer",
                    opacity:      submitting || !body.trim() ? 0.45 : 1,
                    transition:   "opacity 0.15s",
                  }}
                >
                  Send
                </button>
              </form>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
