import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import VaultPasswordForm from "@/components/ui/VaultPasswordForm";
import VaultShell from "@/components/vault/VaultShell";
import StoryboardLayout from "@/components/storyboard/StoryboardLayout";
import VaultBriefReviewGrid from "@/components/vault/VaultBriefReviewGrid";
import {
  getVaultLinkByToken,
  getProjectCells,
  getAssetsByIds,
  getFittingsForVault,
} from "@/lib/projects";
import { resolveTheme } from "@/lib/storyboard-theme";
import type { LayoutConfig } from "@/lib/storyboard-layouts";
import type { VaultTab } from "@/components/vault/VaultTabNav";

export const dynamic = "force-dynamic";

type Params = { token: string };

export default async function VaultPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { token } = await params;

  const link = await getVaultLinkByToken(token);
  if (!link) return notFound();

  // Expired
  if (new Date(link.expires_at) < new Date()) {
    return <ExpiredScreen />;
  }

  // Password gate
  if (link.password_hash) {
    const cookieStore = await cookies();
    const vaultCookie = cookieStore.get(`br_vault_${token}`);
    if (!vaultCookie) {
      return <VaultPasswordForm token={token} />;
    }
  }

  const project = link.project;

  // Qualify tabs
  const cells    = await getProjectCells(project.id);
  const fittings = link.fittings_visible
    ? await getFittingsForVault(project.id)
    : [];

  const hasStoryboardMedia = cells.some((c) => c.asset_id !== null);
  const showStoryboard     = link.storyboard_visible && hasStoryboardMedia;
  const showBriefReview    = link.fittings_visible && fittings.length > 0;

  if (!showStoryboard && !showBriefReview) {
    return <EmptyScreen />;
  }

  // Load assets
  const assetIds = showStoryboard
    ? cells.filter((c) => c.asset_id !== null).map((c) => c.asset_id as number)
    : [];
  const assets = assetIds.length > 0 ? await getAssetsByIds(assetIds) : [];

  // Parse layout + theme
  const theme  = resolveTheme(project.theme_config);
  const layout = parseLayoutConfig(project.layout_config);

  const initialTab: VaultTab = showStoryboard ? "storyboard" : "brief-review";
  const analyticsContext     = `Briefings-${token}`;

  return (
    <VaultShell
      token={token}
      projectId={project.id}
      title={project.title}
      analyticsContext={analyticsContext}
      showStoryboard={showStoryboard}
      showBriefReview={showBriefReview}
      storyboardCommentsAllowed={link.storyboard_comments_allowed}
      fittingsCommentsAllowed={link.fittings_comments_allowed}
      initialTab={initialTab}
      storyboardSlot={
        showStoryboard && layout ? (
          <StoryboardLayout
            project={project}
            rows={layout.rows}
            cells={cells}
            assets={assets}
            theme={theme}
            token={token}
            commentsAllowed={link.storyboard_comments_allowed}
          />
        ) : null
      }
      briefReviewSlot={
        showBriefReview ? (
          <VaultBriefReviewGrid
            fittings={fittings}
            token={token}
            commentsAllowed={link.fittings_comments_allowed}
          />
        ) : null
      }
    />
  );
}

function parseLayoutConfig(raw: string | null): LayoutConfig | null {
  if (!raw) return null;
  try {
    return typeof raw === "object" ? (raw as LayoutConfig) : JSON.parse(raw);
  } catch {
    return null;
  }
}

function ExpiredScreen() {
  return (
    <main
      style={{
        minHeight:      "100dvh",
        display:        "flex",
        flexDirection:  "column",
        alignItems:     "center",
        justifyContent: "center",
        background:     "var(--color-background)",
        padding:        "24px",
        textAlign:      "center",
      }}
    >
      <div
        style={{
          width:        "20px",
          height:       "20px",
          borderRadius: "4px",
          background:   "var(--color-border)",
          margin:       "0 auto 20px",
        }}
      />
      <h1
        style={{
          fontSize:     "1.0625rem",
          fontWeight:   600,
          color:        "var(--color-text-primary)",
          marginBottom: "8px",
        }}
      >
        This link has expired
      </h1>
      <p
        style={{
          fontSize:   "0.875rem",
          color:      "var(--color-text-muted)",
          maxWidth:   "320px",
          lineHeight: 1.6,
        }}
      >
        Please contact the sender to request a new access link.
      </p>
    </main>
  );
}

function EmptyScreen() {
  return (
    <main
      style={{
        minHeight:      "100dvh",
        display:        "flex",
        alignItems:     "center",
        justifyContent: "center",
        background:     "var(--color-background)",
      }}
    >
      <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
        Nothing available to view.
      </p>
    </main>
  );
}
