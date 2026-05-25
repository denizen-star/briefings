"use client";
import { useState, useEffect } from "react";
import type { AdminVaultLink } from "@/lib/projects";
import VaultPolicyToggles, { type VaultPolicy } from "@/components/admin/VaultPolicyToggles";
import { toDateInputValue, defaultVaultExpiryDateInput } from "@/lib/storyboard-vault-dates";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "";

type VaultLinkPanelProps = {
  projectId:    number;
  vaultLink:    AdminVaultLink | null;
  onLinkChange: (link: AdminVaultLink | null) => void;
};

export default function VaultLinkPanel({
  projectId,
  vaultLink,
  onLinkChange,
}: VaultLinkPanelProps) {
  const isPublished = Boolean(vaultLink);
  const [expiresAt,     setExpiresAt]     = useState(
    vaultLink ? toDateInputValue(new Date(vaultLink.expires_at)) : defaultVaultExpiryDateInput()
  );
  const [password,      setPassword]      = useState("");
  const [saving,        setSaving]        = useState(false);
  const [error,         setError]         = useState<string | null>(null);
  const [copied,        setCopied]        = useState(false);
  const [removeConfirm, setRemoveConfirm] = useState(false);

  useEffect(() => {
    setExpiresAt(
      vaultLink
        ? toDateInputValue(new Date(vaultLink.expires_at))
        : defaultVaultExpiryDateInput()
    );
    setPassword("");
    setError(null);
    setRemoveConfirm(false);
  }, [vaultLink?.token, vaultLink?.expires_at]);

  const vaultUrl = vaultLink ? `${SITE_URL}/vault/${vaultLink.token}` : null;

  function handleCopy() {
    if (!vaultUrl) return;
    navigator.clipboard
      .writeText(vaultUrl)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  }

  async function handlePublish() {
    if (!expiresAt) { setError("Expiry date is required"); return; }
    setError(null);
    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        project_id:                  projectId,
        expires_at:                  expiresAt,
        storyboard_visible:          vaultLink?.storyboard_visible          ?? true,
        storyboard_comments_allowed: vaultLink?.storyboard_comments_allowed ?? false,
        fittings_visible:            vaultLink?.fittings_visible            ?? false,
        fittings_comments_allowed:   vaultLink?.fittings_comments_allowed   ?? false,
      };
      if (password.trim()) body.password = password.trim();

      const res = await fetch("/api/admin/vault-links", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(body),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(j.error ?? "Failed to publish");
      }
      const data = await res.json() as {
        token: string; expires_at: string; has_password: boolean;
        storyboard_visible: boolean; storyboard_comments_allowed: boolean;
        fittings_visible: boolean; fittings_comments_allowed: boolean;
      };
      onLinkChange({
        token:                       data.token,
        expires_at:                  data.expires_at,
        has_password:                data.has_password,
        storyboard_visible:          data.storyboard_visible,
        storyboard_comments_allowed: data.storyboard_comments_allowed,
        fittings_visible:            data.fittings_visible,
        fittings_comments_allowed:   data.fittings_comments_allowed,
      });
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove() {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/vault-links?project_id=${projectId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove link");
      onLinkChange(null);
      setRemoveConfirm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove");
    } finally {
      setSaving(false);
    }
  }

  function handlePolicySaved(policy: VaultPolicy) {
    if (!vaultLink) return;
    onLinkChange({ ...vaultLink, ...policy });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Live URL */}
      {vaultUrl && (
        <div
          style={{
            padding:      "14px 16px",
            borderRadius: "var(--radius-card, 8px)",
            border:       "1px solid var(--color-border)",
            background:   "var(--color-surface)",
          }}
        >
          <div
            style={{
              display:        "flex",
              alignItems:     "center",
              justifyContent: "space-between",
              gap:            "12px",
              marginBottom:   "8px",
            }}
          >
            <a
              href={vaultUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex:         1,
                fontSize:     "0.8125rem",
                color:        "var(--color-accent)",
                overflow:     "hidden",
                textOverflow: "ellipsis",
                whiteSpace:   "nowrap",
                textDecoration: "none",
              }}
            >
              {vaultUrl}
            </a>
            <button
              onClick={handleCopy}
              style={{
                flexShrink:   0,
                padding:      "4px 12px",
                borderRadius: "var(--radius-button, 6px)",
                border:       "1px solid var(--color-border)",
                background:   "#ffffff",
                fontSize:     "0.75rem",
                fontWeight:   500,
                color:        copied ? "var(--color-success)" : "var(--color-text-secondary)",
                cursor:       "pointer",
                transition:   "color 0.15s",
              }}
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", margin: 0 }}>
            Expires{" "}
            {new Date(vaultLink!.expires_at).toLocaleDateString("en-US", {
              month: "short", day: "numeric", year: "numeric",
            })}
            {vaultLink!.has_password && " · Passphrase protected"}
          </p>
        </div>
      )}

      {/* Expiry + passphrase form */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div>
          <label style={labelStyle}>
            {isPublished ? "New expiry date" : "Expiry date"}
          </label>
          <input
            type="date"
            value={expiresAt}
            min={toDateInputValue(new Date())}
            onChange={(e) => setExpiresAt(e.target.value)}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>
            Passphrase{" "}
            <span style={{ color: "var(--color-text-muted)", fontWeight: 400 }}>
              {isPublished ? "(blank = keep current)" : "(optional)"}
            </span>
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={isPublished ? "Set a new passphrase…" : "Optional passphrase…"}
            autoComplete="new-password"
            style={inputStyle}
          />
        </div>
      </div>

      {error && (
        <p style={{ fontSize: "0.75rem", color: "var(--color-destructive)", marginTop: "-12px" }}>
          {error}
        </p>
      )}

      {/* Actions */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px" }}>
        <button
          onClick={handlePublish}
          disabled={saving}
          style={{ ...btnStyle, background: "var(--color-accent)", color: "#fff", border: "none" }}
        >
          {saving ? "Saving…" : isPublished ? "Regenerate link" : "Publish link"}
        </button>

        {isPublished && !removeConfirm && (
          <button
            onClick={() => setRemoveConfirm(true)}
            disabled={saving}
            style={{ ...btnStyle, background: "none", color: "var(--color-destructive)", border: "1px solid var(--color-destructive)30" }}
          >
            Remove link
          </button>
        )}

        {isPublished && removeConfirm && (
          <>
            <span style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
              Clients lose access immediately.
            </span>
            <button
              onClick={handleRemove}
              disabled={saving}
              style={{ ...btnStyle, background: "var(--color-destructive)", color: "#fff", border: "none" }}
            >
              Yes, remove
            </button>
            <button
              onClick={() => setRemoveConfirm(false)}
              disabled={saving}
              style={{ ...btnStyle, background: "none", color: "var(--color-text-muted)", border: "1px solid var(--color-border)" }}
            >
              Cancel
            </button>
          </>
        )}
      </div>

      {/* Policy toggles */}
      {isPublished && (
        <div>
          <p style={{ ...sectionLabelStyle, marginBottom: "14px" }}>Access policy</p>
          <VaultPolicyToggles
            projectId={projectId}
            vaultLink={vaultLink}
            onSaved={handlePolicySaved}
          />
        </div>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display:      "block",
  fontSize:     "0.75rem",
  fontWeight:   500,
  color:        "var(--color-text-secondary)",
  marginBottom: "5px",
};

const inputStyle: React.CSSProperties = {
  display:      "block",
  width:        "100%",
  padding:      "9px 11px",
  borderRadius: "var(--radius-input, 6px)",
  border:       "1px solid var(--color-border)",
  background:   "#ffffff",
  fontSize:     "0.875rem",
  color:        "var(--color-text-primary)",
  outline:      "none",
};

const btnStyle: React.CSSProperties = {
  padding:      "8px 16px",
  borderRadius: "var(--radius-button, 6px)",
  fontSize:     "0.8125rem",
  fontWeight:   500,
  cursor:       "pointer",
  transition:   "opacity 0.15s",
};

const sectionLabelStyle: React.CSSProperties = {
  fontSize:     "0.6875rem",
  fontWeight:   600,
  letterSpacing: "0.07em",
  textTransform: "uppercase",
  color:        "var(--color-text-muted)",
};
