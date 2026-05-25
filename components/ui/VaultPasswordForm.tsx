"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type VaultPasswordFormProps = {
  token: string;
};

export default function VaultPasswordForm({ token }: VaultPasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState<string | null>(null);
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/vault/validate", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ token, password }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        setError("Incorrect access code. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight:      "100dvh",
        display:        "flex",
        alignItems:     "center",
        justifyContent: "center",
        background:     "var(--color-background)",
        padding:        "24px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "360px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div
            style={{
              width:        "28px",
              height:       "28px",
              borderRadius: "7px",
              background:   "var(--color-accent)",
              margin:       "0 auto 20px",
            }}
          />
          <h1
            style={{
              fontSize:     "1.0625rem",
              fontWeight:   600,
              color:        "var(--color-text-primary)",
              marginBottom: "6px",
            }}
          >
            Protected brief
          </h1>
          <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
            Enter your access code to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: error ? "8px" : "16px" }}>
            <label
              htmlFor="vault-password"
              style={{
                display:      "block",
                fontSize:     "0.75rem",
                fontWeight:   500,
                color:        "var(--color-text-secondary)",
                marginBottom: "6px",
              }}
            >
              Access code
            </label>
            <input
              id="vault-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              style={{
                display:      "block",
                width:        "100%",
                padding:      "10px 12px",
                borderRadius: "var(--radius-input, 6px)",
                border:       "1px solid var(--color-border)",
                background:   "#ffffff",
                fontSize:     "0.875rem",
                color:        "var(--color-text-primary)",
                outline:      "none",
              }}
            />
          </div>

          {error && (
            <p
              style={{
                fontSize:     "0.75rem",
                color:        "var(--color-destructive)",
                marginBottom: "14px",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !password}
            style={{
              display:      "block",
              width:        "100%",
              padding:      "10px 16px",
              borderRadius: "var(--radius-button, 6px)",
              background:   "var(--color-accent)",
              color:        "#ffffff",
              fontSize:     "0.875rem",
              fontWeight:   500,
              border:       "none",
              cursor:       loading || !password ? "not-allowed" : "pointer",
              opacity:      loading || !password ? 0.45 : 1,
              transition:   "opacity 0.15s",
            }}
          >
            {loading ? "Verifying…" : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
