"use client";
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function NewProjectForm() {
  const [title,      setTitle]      = useState("");
  const [clientName, setClientName] = useState("");
  const [saving,     setSaving]     = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError("Title is required"); return; }
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/projects", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ title: title.trim(), client_name: clientName.trim() || null }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(j.error ?? "Failed to create project");
      }
      const created = await res.json() as { id: number };
      router.push(`/admin/projects/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background:   "var(--color-background)",
        border:       "1px solid var(--color-border)",
        borderRadius: "var(--radius-card, 8px)",
        padding:      "20px",
        display:      "flex",
        flexDirection: "column",
        gap:          "14px",
      }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
        <div>
          <label style={labelStyle}>Project title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Q3 Campaign"
            required
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>
            Client name{" "}
            <span style={{ color: "var(--color-text-muted)", fontWeight: 400 }}>(optional)</span>
          </label>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Acme Corp"
            style={inputStyle}
          />
        </div>
      </div>

      {error && (
        <p style={{ fontSize: "0.75rem", color: "var(--color-destructive)", margin: 0 }}>
          {error}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={saving}
          style={{
            padding:      "8px 18px",
            borderRadius: "var(--radius-button, 6px)",
            background:   "var(--color-accent)",
            color:        "#fff",
            border:       "none",
            fontSize:     "0.8125rem",
            fontWeight:   500,
            cursor:       saving ? "not-allowed" : "pointer",
            opacity:      saving ? 0.6 : 1,
            transition:   "opacity 0.15s",
          }}
        >
          {saving ? "Creating…" : "Create project"}
        </button>
      </div>
    </form>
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
