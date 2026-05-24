// Stub — implementation in Agent 04 (admin-publish) after Agent 02 (data-layer)
export default function AdminPage() {
  return (
    <main className="flex items-center justify-center min-h-dvh" style={{ background: "var(--color-surface)" }}>
      <div
        style={{
          background: "var(--color-background)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-card)",
          padding: "48px 40px",
          width: "100%",
          maxWidth: "400px",
          textAlign: "center",
        }}
      >
        <p className="text-[1.375rem] font-semibold tracking-tight mb-1" style={{ color: "var(--color-text-primary)" }}>
          Briefings
        </p>
        <p className="text-[0.8125rem]" style={{ color: "var(--color-text-muted)" }}>
          Admin — coming soon
        </p>
      </div>
    </main>
  );
}
