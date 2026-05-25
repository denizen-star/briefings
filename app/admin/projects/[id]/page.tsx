import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { isAdminSession } from "@/lib/admin-auth";
import { getAdminProject } from "@/lib/projects";
import AdminNav from "@/components/admin/AdminNav";
import ProjectVaultSection      from "@/components/admin/ProjectVaultSection";
import ProjectStoryboardSection from "@/components/admin/ProjectStoryboardSection";
import ProjectAnalyticsSection  from "@/components/admin/ProjectAnalyticsSection";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function AdminProjectPage({ params }: Props) {
  const authed = await isAdminSession();
  if (!authed) redirect("/admin/login");

  const { id } = await params;
  const projectId = parseInt(id, 10);
  if (isNaN(projectId)) notFound();

  const project = await getAdminProject(projectId);
  if (!project) notFound();

  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const vaultUrl = project.vault_link
    ? `${SITE_URL}/vault/${project.vault_link.token}`
    : null;

  const storyboardProject = {
    id:            project.id,
    layout_config: project.layout_config ?? null,
    theme_config:  project.theme_config  ?? null,
  };

  return (
    <div style={{ minHeight: "100dvh", background: "var(--color-surface)" }}>
      <AdminNav />

      <main
        style={{
          maxWidth: "1080px",
          margin:   "0 auto",
          padding:  "40px 24px 80px",
        }}
      >
        {/* Back link */}
        <Link
          href="/admin"
          style={{
            display:        "inline-flex",
            alignItems:     "center",
            gap:            "6px",
            fontSize:       "0.8125rem",
            color:          "var(--color-text-muted)",
            textDecoration: "none",
            marginBottom:   "28px",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path
              d="M10 3L5 8l5 5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          All projects
        </Link>

        {/* Project header */}
        <div style={{ marginBottom: "36px" }}>
          <h1
            style={{
              fontSize:      "1.25rem",
              fontWeight:    700,
              color:         "var(--color-text-primary)",
              letterSpacing: "-0.015em",
              marginBottom:  "4px",
            }}
          >
            {project.title}
          </h1>
          {project.client_name && (
            <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
              {project.client_name}
            </p>
          )}
        </div>

        {/* View as client */}
        {vaultUrl && (
          <div style={{ marginBottom: "32px" }}>
            <a
              href={vaultUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display:        "inline-flex",
                alignItems:     "center",
                gap:            "6px",
                fontSize:       "0.8125rem",
                color:          "var(--color-accent)",
                textDecoration: "none",
                fontWeight:     500,
              }}
            >
              View as client
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 13L13 3M13 3H7M13 3v6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        )}

        {/* Storyboard editor */}
        <section style={{ marginBottom: "40px" }}>
          <p
            style={{
              fontSize:      "0.6875rem",
              fontWeight:    600,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              color:         "var(--color-text-muted)",
              marginBottom:  "16px",
            }}
          >
            Storyboard
          </p>
          <ProjectStoryboardSection project={storyboardProject} />
        </section>

        {/* Vault link panel */}
        <section style={{ marginBottom: "40px" }}>
          <p
            style={{
              fontSize:      "0.6875rem",
              fontWeight:    600,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              color:         "var(--color-text-muted)",
              marginBottom:  "16px",
            }}
          >
            Client access
          </p>
          <div
            style={{
              background:   "var(--color-background)",
              border:       "1px solid var(--color-border)",
              borderRadius: "var(--radius-card, 8px)",
              padding:      "24px",
            }}
          >
            <ProjectVaultSection
              projectId={project.id}
              initialVaultLink={project.vault_link}
            />
          </div>
        </section>

        {/* Activity */}
        <section>
          <p
            style={{
              fontSize:      "0.6875rem",
              fontWeight:    600,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              color:         "var(--color-text-muted)",
              marginBottom:  "16px",
            }}
          >
            Activity
          </p>
          <div
            style={{
              background:   "var(--color-background)",
              border:       "1px solid var(--color-border)",
              borderRadius: "var(--radius-card, 8px)",
              padding:      "24px",
            }}
          >
            <ProjectAnalyticsSection projectId={project.id} />
          </div>
        </section>
      </main>
    </div>
  );
}
