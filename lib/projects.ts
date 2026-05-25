/**
 * Data access layer — br_* tables.
 *
 * All vault-facing helpers live here. Admin mutation routes use adminExec
 * directly; read helpers used by both admin and vault live here.
 */

import { adminQuery, DB_ENABLED, toJsonString } from "@/lib/admin-db";
import type { LayoutConfig } from "@/lib/storyboard-layouts";

export { toJsonString };

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProjectForVault = {
  id:            number;
  title:         string;
  client_name:   string | null;
  description:   string | null;
  layout_config: string | null;
  theme_config:  string | null;
};

export type VaultLink = {
  id:                          number;
  project_id:                  number;
  token:                       string;
  expires_at:                  string;
  password_hash:               string | null;
  storyboard_visible:          boolean;
  storyboard_comments_allowed: boolean;
  fittings_visible:            boolean;
  fittings_comments_allowed:   boolean;
};

export type ProjectCell = {
  cell_index:  number;
  asset_id:    number | null;
  title:       string | null;
  description: string | null;
};

export type CellAssetMeta = {
  id:          number;
  file_path:   string | null;
  alt_text:    string | null;
  poster_path: string | null;
  width:       number | null;
  height:      number | null;
  mime_type:   string | null;
};

export type FittingForVault = {
  id:         number;
  sort_order: number;
  notes:      string | null;
};

// ─── Vault link ───────────────────────────────────────────────────────────────

export async function getVaultLinkByToken(
  token: string
): Promise<(VaultLink & { project: ProjectForVault }) | null> {
  if (!DB_ENABLED) return null;

  type RawRow = {
    id:                          number;
    project_id:                  number;
    token:                       string;
    expires_at:                  string;
    password_hash:               string | null;
    storyboard_visible:          number;
    storyboard_comments_allowed: number;
    fittings_visible:            number;
    fittings_comments_allowed:   number;
    project_title:               string;
    project_client_name:         string | null;
    project_description:         string | null;
    project_layout_config:       string | null;
    project_theme_config:        string | null;
  };

  const rows = await adminQuery<RawRow>(
    `SELECT
       vl.id, vl.project_id, vl.token, vl.expires_at, vl.password_hash,
       vl.storyboard_visible, vl.storyboard_comments_allowed,
       vl.fittings_visible,   vl.fittings_comments_allowed,
       p.title       AS project_title,
       p.client_name AS project_client_name,
       p.description AS project_description,
       p.layout_config AS project_layout_config,
       p.theme_config  AS project_theme_config
     FROM br_vault_links AS vl
     JOIN br_projects    AS p ON p.id = vl.project_id
     WHERE vl.token = ?
     LIMIT 1`,
    [token]
  );

  if (!rows || rows.length === 0) return null;
  const row = rows[0];

  return {
    id:                          row.id,
    project_id:                  row.project_id,
    token:                       row.token,
    expires_at:                  row.expires_at,
    password_hash:               row.password_hash,
    storyboard_visible:          Boolean(row.storyboard_visible),
    storyboard_comments_allowed: Boolean(row.storyboard_comments_allowed),
    fittings_visible:            Boolean(row.fittings_visible),
    fittings_comments_allowed:   Boolean(row.fittings_comments_allowed),
    project: {
      id:            row.project_id,
      title:         row.project_title,
      client_name:   row.project_client_name,
      description:   row.project_description,
      layout_config: toJsonString(row.project_layout_config),
      theme_config:  toJsonString(row.project_theme_config),
    },
  };
}

// ─── Project cells ────────────────────────────────────────────────────────────

export async function getProjectCells(projectId: number): Promise<ProjectCell[]> {
  if (!DB_ENABLED) return [];

  type Row = {
    cell_index:       number;
    asset_id:         number | null;
    cell_title:       string | null;
    cell_description: string | null;
  };

  const rows = await adminQuery<Row>(
    `SELECT cell_index, asset_id, cell_title, cell_description
     FROM br_project_cells
     WHERE project_id = ?
     ORDER BY cell_index ASC`,
    [projectId]
  );

  return (rows ?? []).map((r) => ({
    cell_index:  r.cell_index,
    asset_id:    r.asset_id,
    title:       r.cell_title ?? null,
    description: r.cell_description ?? null,
  }));
}

// ─── Layout config ────────────────────────────────────────────────────────────

export async function getProjectLayoutConfig(
  projectId: number
): Promise<LayoutConfig | null> {
  if (!DB_ENABLED) return null;

  const rows = await adminQuery<{ layout_config: string | null }>(
    "SELECT layout_config FROM br_projects WHERE id = ? LIMIT 1",
    [projectId]
  );

  if (!rows || rows.length === 0) return null;
  const raw = rows[0].layout_config;
  if (!raw) return null;

  try {
    if (typeof raw === "object") return raw as LayoutConfig;
    return JSON.parse(raw as unknown as string) as LayoutConfig;
  } catch {
    return null;
  }
}

// ─── Assets ──────────────────────────────────────────────────────────────────

export async function getAssetsByIds(ids: number[]): Promise<CellAssetMeta[]> {
  if (!DB_ENABLED || ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(", ");
  const rows = await adminQuery<CellAssetMeta>(
    `SELECT id, file_path, alt_text, poster_path, width, height, mime_type
     FROM br_assets
     WHERE id IN (${placeholders})`,
    ids
  );
  return rows ?? [];
}

// ─── Fittings ────────────────────────────────────────────────────────────────

/** Returns fittings with an image — used for Brief Review tab and publish gate. */
export async function getFittingsForVault(projectId: number): Promise<FittingForVault[]> {
  if (!DB_ENABLED) return [];
  const rows = await adminQuery<FittingForVault>(
    `SELECT id, sort_order, notes
     FROM br_fittings
     WHERE project_id = ? AND image_data IS NOT NULL
     ORDER BY sort_order ASC`,
    [projectId]
  );
  return rows ?? [];
}

// ─── Publish gate ─────────────────────────────────────────────────────────────

/**
 * Returns true when the project has at least one piece of storyboard media.
 * Mirrors the tab-qualification check in the vault renderer — both must use this.
 *
 * Row-layout mode: ≥1 cell with asset_id in br_project_cells
 * Legacy mode (layout_config IS NULL): ≥1 row in br_project_assets
 */
export async function projectHasStoryboardMedia(projectId: number): Promise<boolean> {
  if (!DB_ENABLED) return false;

  const rows = await adminQuery<{
    layout_config: string | null;
    cell_count:    number;
    legacy_count:  number;
  }>(
    `SELECT
       p.layout_config,
       (SELECT COUNT(*) FROM br_project_cells  WHERE project_id = ? AND asset_id IS NOT NULL) AS cell_count,
       (SELECT COUNT(*) FROM br_project_assets WHERE project_id = ?)                          AS legacy_count
     FROM br_projects p
     WHERE p.id = ?
     LIMIT 1`,
    [projectId, projectId, projectId]
  );

  if (!rows || rows.length === 0) return false;
  const { layout_config, cell_count, legacy_count } = rows[0];
  if (layout_config) return Number(cell_count) > 0;
  return Number(legacy_count) > 0;
}

// ─── Admin types ──────────────────────────────────────────────────────────────

export type AdminVaultLink = {
  token:                       string;
  expires_at:                  string;
  has_password:                boolean;
  storyboard_visible:          boolean;
  storyboard_comments_allowed: boolean;
  fittings_visible:            boolean;
  fittings_comments_allowed:   boolean;
};

export type AdminProject = {
  id:            number;
  title:         string;
  client_name:   string | null;
  description:   string | null;
  sort_order:    number;
  created_at:    string;
  layout_config: string | null;
  theme_config:  string | null;
  vault_link:    AdminVaultLink | null;
};

// ─── Admin queries ────────────────────────────────────────────────────────────

export async function getAdminProjects(): Promise<AdminProject[]> {
  if (!DB_ENABLED) return [];

  type Row = {
    id:                          number;
    title:                       string;
    client_name:                 string | null;
    description:                 string | null;
    sort_order:                  number;
    created_at:                  string;
    layout_config:               unknown;
    theme_config:                unknown;
    vl_token:                    string | null;
    vl_expires_at:               string | null;
    vl_has_password:             number | null;
    vl_storyboard_visible:       number | null;
    vl_storyboard_comments:      number | null;
    vl_fittings_visible:         number | null;
    vl_fittings_comments:        number | null;
  };

  const rows = await adminQuery<Row>(
    `SELECT
       p.id, p.title, p.client_name, p.description, p.sort_order, p.created_at,
       p.layout_config, p.theme_config,
       vl.token           AS vl_token,
       vl.expires_at      AS vl_expires_at,
       (vl.password_hash IS NOT NULL) AS vl_has_password,
       vl.storyboard_visible          AS vl_storyboard_visible,
       vl.storyboard_comments_allowed AS vl_storyboard_comments,
       vl.fittings_visible            AS vl_fittings_visible,
       vl.fittings_comments_allowed   AS vl_fittings_comments
     FROM br_projects p
     LEFT JOIN br_vault_links vl ON vl.project_id = p.id
     ORDER BY p.sort_order ASC, p.id DESC`
  );

  return (rows ?? []).map(rowToAdminProject);
}

export async function getAdminProject(id: number): Promise<AdminProject | null> {
  if (!DB_ENABLED) return null;

  type Row = {
    id:                          number;
    title:                       string;
    client_name:                 string | null;
    description:                 string | null;
    sort_order:                  number;
    created_at:                  string;
    layout_config:               unknown;
    theme_config:                unknown;
    vl_token:                    string | null;
    vl_expires_at:               string | null;
    vl_has_password:             number | null;
    vl_storyboard_visible:       number | null;
    vl_storyboard_comments:      number | null;
    vl_fittings_visible:         number | null;
    vl_fittings_comments:        number | null;
  };

  const rows = await adminQuery<Row>(
    `SELECT
       p.id, p.title, p.client_name, p.description, p.sort_order, p.created_at,
       p.layout_config, p.theme_config,
       vl.token           AS vl_token,
       vl.expires_at      AS vl_expires_at,
       (vl.password_hash IS NOT NULL) AS vl_has_password,
       vl.storyboard_visible          AS vl_storyboard_visible,
       vl.storyboard_comments_allowed AS vl_storyboard_comments,
       vl.fittings_visible            AS vl_fittings_visible,
       vl.fittings_comments_allowed   AS vl_fittings_comments
     FROM br_projects p
     LEFT JOIN br_vault_links vl ON vl.project_id = p.id
     WHERE p.id = ?
     LIMIT 1`,
    [id]
  );

  if (!rows || rows.length === 0) return null;
  return rowToAdminProject(rows[0]);
}

function rowToAdminProject(row: {
  id: number; title: string; client_name: string | null;
  description: string | null; sort_order: number; created_at: string;
  layout_config: unknown; theme_config: unknown;
  vl_token: string | null; vl_expires_at: string | null;
  vl_has_password: number | null; vl_storyboard_visible: number | null;
  vl_storyboard_comments: number | null; vl_fittings_visible: number | null;
  vl_fittings_comments: number | null;
}): AdminProject {
  return {
    id:            row.id,
    title:         row.title,
    client_name:   row.client_name,
    description:   row.description,
    sort_order:    row.sort_order,
    created_at:    row.created_at,
    layout_config: toJsonString(row.layout_config),
    theme_config:  toJsonString(row.theme_config),
    vault_link: row.vl_token ? {
      token:                       row.vl_token,
      expires_at:                  row.vl_expires_at ?? "",
      has_password:                Boolean(row.vl_has_password),
      storyboard_visible:          Boolean(row.vl_storyboard_visible),
      storyboard_comments_allowed: Boolean(row.vl_storyboard_comments),
      fittings_visible:            Boolean(row.vl_fittings_visible),
      fittings_comments_allowed:   Boolean(row.vl_fittings_comments),
    } : null,
  };
}
