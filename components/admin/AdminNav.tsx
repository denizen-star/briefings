"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminNav() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <nav
      style={{
        position:       "sticky",
        top:            0,
        zIndex:         40,
        height:         "var(--nav-height, 56px)",
        background:     "rgba(255,255,255,0.92)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom:   "1px solid var(--color-border)",
        display:        "flex",
        alignItems:     "center",
        justifyContent: "space-between",
        paddingLeft:    "24px",
        paddingRight:   "24px",
        gap:            "16px",
      }}
    >
      {/* Logo */}
      <Link
        href="/admin"
        style={{
          display:    "flex",
          alignItems: "center",
          gap:        "8px",
          textDecoration: "none",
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
        <span
          style={{
            fontSize:   "0.875rem",
            fontWeight: 700,
            color:      "var(--color-text-primary)",
            letterSpacing: "-0.01em",
          }}
        >
          Briefings
        </span>
        <span
          style={{
            fontSize:   "0.75rem",
            color:      "var(--color-text-muted)",
            fontWeight: 400,
          }}
        >
          Admin
        </span>
      </Link>

      {/* Log out */}
      <button
        onClick={handleLogout}
        style={{
          padding:      "5px 12px",
          borderRadius: "var(--radius-button, 6px)",
          border:       "1px solid var(--color-border)",
          background:   "none",
          fontSize:     "0.8125rem",
          color:        "var(--color-text-muted)",
          cursor:       "pointer",
        }}
      >
        Log out
      </button>
    </nav>
  );
}
