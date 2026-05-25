"use client";
import { useState, useRef, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [error,   setError]   = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef              = useRef<HTMLInputElement>(null);
  const router                = useRouter();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const password = inputRef.current?.value ?? "";
    try {
      const res = await fetch("/api/admin/auth", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ password }),
      });
      if (res.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError("Incorrect password.");
        if (inputRef.current) {
          inputRef.current.value = "";
          inputRef.current.focus();
        }
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ width: "100%", maxWidth: "360px" }}>
      {/* Logo + title */}
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <div
          style={{
            width:        "28px",
            height:       "28px",
            borderRadius: "7px",
            background:   "var(--color-accent)",
            margin:       "0 auto 16px",
          }}
        />
        <h1
          style={{
            fontSize:     "1.0625rem",
            fontWeight:   700,
            color:        "var(--color-text-primary)",
            letterSpacing: "-0.01em",
            marginBottom: "4px",
          }}
        >
          Briefings
        </h1>
        <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
          Admin console
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: error ? "8px" : "14px" }}>
          <label
            htmlFor="admin-password"
            style={{
              display:      "block",
              fontSize:     "0.75rem",
              fontWeight:   500,
              color:        "var(--color-text-secondary)",
              marginBottom: "6px",
            }}
          >
            Password
          </label>
          <input
            ref={inputRef}
            id="admin-password"
            type="password"
            placeholder="••••••••"
            required
            autoFocus
            autoComplete="current-password"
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
              marginBottom: "12px",
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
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
            cursor:       loading ? "not-allowed" : "pointer",
            opacity:      loading ? 0.5 : 1,
            transition:   "opacity 0.15s",
          }}
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
