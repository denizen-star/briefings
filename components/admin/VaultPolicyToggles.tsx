"use client";
import { useState, useEffect } from "react";
import type { AdminVaultLink } from "@/lib/projects";

export type VaultPolicy = {
  storyboard_visible:          boolean;
  storyboard_comments_allowed: boolean;
  fittings_visible:            boolean;
  fittings_comments_allowed:   boolean;
};

type VaultPolicyTogglesProps = {
  projectId: number;
  vaultLink: AdminVaultLink | null;
  onSaved:   (policy: VaultPolicy) => void;
};

function Toggle({
  label,
  checked,
  onChange,
  disabled,
}: {
  label:    string;
  checked:  boolean;
  onChange: (v: boolean) => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      style={{
        display:        "flex",
        alignItems:     "center",
        gap:            "10px",
        background:     "none",
        border:         "none",
        cursor:         disabled ? "not-allowed" : "pointer",
        padding:        0,
        opacity:        disabled ? 0.45 : 1,
        textAlign:      "left",
      }}
    >
      {/* Track */}
      <span
        style={{
          flexShrink:      0,
          width:           "36px",
          height:          "20px",
          borderRadius:    "10px",
          background:      checked ? "var(--color-accent)" : "var(--color-border)",
          position:        "relative",
          transition:      "background 0.15s",
          display:         "inline-block",
        }}
      >
        {/* Thumb */}
        <span
          style={{
            position:    "absolute",
            top:         "2px",
            left:        checked ? "18px" : "2px",
            width:       "16px",
            height:      "16px",
            borderRadius: "50%",
            background:  "#ffffff",
            boxShadow:   "0 1px 3px rgba(0,0,0,0.2)",
            transition:  "left 0.15s",
          }}
        />
      </span>
      <span
        style={{
          fontSize:   "0.8125rem",
          color:      "var(--color-text-primary)",
          fontWeight: checked ? 500 : 400,
        }}
      >
        {label}
      </span>
    </button>
  );
}

export default function VaultPolicyToggles({
  projectId,
  vaultLink,
  onSaved,
}: VaultPolicyTogglesProps) {
  const [sv,  setSv]  = useState(Boolean(vaultLink?.storyboard_visible));
  const [sca, setSca] = useState(Boolean(vaultLink?.storyboard_comments_allowed));
  const [fv,  setFv]  = useState(Boolean(vaultLink?.fittings_visible));
  const [fca, setFca] = useState(Boolean(vaultLink?.fittings_comments_allowed));
  const [saving, setSaving] = useState(false);
  const [msg,    setMsg]    = useState<string | null>(null);

  useEffect(() => {
    setSv(Boolean(vaultLink?.storyboard_visible));
    setSca(Boolean(vaultLink?.storyboard_comments_allowed));
    setFv(Boolean(vaultLink?.fittings_visible));
    setFca(Boolean(vaultLink?.fittings_comments_allowed));
  }, [vaultLink?.token]);

  if (!vaultLink) {
    return (
      <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
        Publish a link to configure access policy.
      </p>
    );
  }

  async function save(patch: Partial<VaultPolicy>) {
    const next: VaultPolicy = {
      storyboard_visible: sv,
      storyboard_comments_allowed: sca,
      fittings_visible: fv,
      fittings_comments_allowed: fca,
      ...patch,
    };
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/vault-links?project_id=${projectId}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(next),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(j.error ?? "Failed to save");
      }
      onSaved(next);
      setMsg("Saved");
      setTimeout(() => setMsg(null), 1500);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Error saving");
      setTimeout(() => setMsg(null), 3000);
    } finally {
      setSaving(false);
    }
  }

  function toggle(key: keyof VaultPolicy, value: boolean, setter: (v: boolean) => void) {
    setter(value);
    void save({ [key]: value });
  }

  const isSavedOk = msg === "Saved";

  return (
    <div>
      <div
        style={{
          display:             "grid",
          gridTemplateColumns: "1fr 1fr",
          gap:                 "16px 32px",
        }}
      >
        <Toggle
          label="Storyboard visible"
          checked={sv}
          onChange={(v) => toggle("storyboard_visible", v, setSv)}
          disabled={saving}
        />
        <Toggle
          label="Brief Review visible"
          checked={fv}
          onChange={(v) => toggle("fittings_visible", v, setFv)}
          disabled={saving}
        />
        <Toggle
          label="Storyboard comments"
          checked={sca}
          onChange={(v) => toggle("storyboard_comments_allowed", v, setSca)}
          disabled={saving || !sv}
        />
        <Toggle
          label="Brief Review comments"
          checked={fca}
          onChange={(v) => toggle("fittings_comments_allowed", v, setFca)}
          disabled={saving || !fv}
        />
      </div>

      {msg && (
        <p
          style={{
            marginTop: "12px",
            fontSize:  "0.75rem",
            color:     isSavedOk ? "var(--color-success)" : "var(--color-destructive)",
          }}
        >
          {msg}
        </p>
      )}
    </div>
  );
}
