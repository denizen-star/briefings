import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminSession } from "@/lib/admin-auth";
import { getAdminProjects } from "@/lib/projects";
import AdminNav from "@/components/admin/AdminNav";
import NewProjectForm from "@/components/admin/NewProjectForm";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const authed = await isAdminSession();
  if (!authed) redirect("/admin/login");

  const projects = await getAdminProjects();

  return (
    <div style={{ minHeight: "100dvh", background: "var(--color-surface)" }}>
      <AdminNav />

      <main
        style={{
          maxWidth: "760px",
          margin:   "0 auto",
          padding:  "40px 24px 80px",
        }}
      >
        {/* Header */}
        <div
          style={{
            display:        "flex",
            alignItems:     "center",
            justifyContent: "space-between",
            marginBottom:   "32px",
          }}
        >
          <div>
            <h1
              style={{
                fontSize:      "1.125rem",
                fontWeight:    700,
                color:         "var(--color-text-primary)",
                letterSpacing: "-0.01em",
                marginBottom:  "2px",
              }}
            >
              Projects
            </h1>
            <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
              {projects.length === 0
                ? "No projects yet"
                : `${projects.length} project${projects.length === 1 ? "" : "s"}`}
            </p>
          </div>
        </div>

        {/* Project list */}
        {projects.length > 0 && (
          <div
            style={{
              display:       "flex",
              flexDirection: "column",
              marginBottom:  "40px",
              borderRadius:  "var(--radius-card, 8px)",
              overflow:      "hidden",
              border:        "1px solid var(--color-border)",
            }}
          >
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/admin/projects/${p.id}`}
                style={{
                  display:        "flex",
                  alignItems:     "center",
                  justifyContent: "space-between",
                  padding:        "16px 20px",
                  background:     "var(--color-background)",
                  textDecoration: "none",
                  gap:            "16px",
                  borderBottom:   "1px solid var(--color-border)",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <p
                    style={{
                      fontSize:     "0.875rem",
                      fontWeight:   600,
                      color:        "var(--color-text-primary)",
                      overflow:     "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace:   "nowrap",
                    }}
                  >
                    {p.title}
                  </p>
                  {p.client_name && (
                    <p
                      style={{
                        fontSize:     "0.75rem",
                        color:        "var(--color-text-muted)",
                        overflow:     "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace:   "nowrap",
                        marginTop:    "2px",
                      }}
                    >
                      {p.client_name}
                    </p>
                  )}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
                  <span
                    style={{
                      fontSize:     "0.6875rem",
                      fontWeight:   500,
                      padding:      "2px 8px",
                      borderRadius: "999px",
                      background:   p.vault_link
                        ? "color-mix(in srgb, var(--color-success) 12%, transparent)"
                        : "var(--color-surface)",
                      color: p.vault_link
                        ? "var(--color-success)"
                        : "var(--color-text-muted)",
                      border: p.vault_link
                        ? "1px solid color-mix(in srgb, var(--color-success) 30%, transparent)"
                        : "1px solid var(--color-border)",
                    }}
                  >
                    {p.vault_link ? "Published" : "Draft"}
                  </span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    <path
                      d="M6 3l5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* New project form */}
        <div>
          <p
            style={{
              fontSize:      "0.6875rem",
              fontWeight:    600,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              color:         "var(--color-text-muted)",
              marginBottom:  "14px",
            }}
          >
            New project
          </p>
          <NewProjectForm />
        </div>
      </main>
    </div>
  );
}
