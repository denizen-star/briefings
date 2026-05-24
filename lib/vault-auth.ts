/**
 * Vault token resolution — shared across all /api/vault/* routes.
 *
 * Token = client session (no accounts). Routes call resolveVaultToken(),
 * which returns project_id + policy flags, or an error response to forward.
 *
 * Errors:
 *   401 — token missing, not found, or expired
 *   503 — DB not configured
 */

import { NextResponse } from "next/server";
import { adminQuery, DB_ENABLED } from "@/lib/admin-db";

// ─── Types ────────────────────────────────────────────────────────────────────

export type VaultPolicy = {
  storyboard_visible:          boolean;
  storyboard_comments_allowed: boolean;
  fittings_visible:            boolean;
  fittings_comments_allowed:   boolean;
};

export type VaultSession = {
  project_id: number;
  policy:     VaultPolicy;
};

type VaultLinkRow = {
  project_id:                  number;
  expires_at:                  string;
  storyboard_visible:          number;
  storyboard_comments_allowed: number;
  fittings_visible:            number;
  fittings_comments_allowed:   number;
};

// ─── Core helper ─────────────────────────────────────────────────────────────

export async function resolveVaultToken(
  token: string | null | undefined
): Promise<{ session: VaultSession } | { error: NextResponse }> {
  if (!token) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (!DB_ENABLED) {
    return { error: NextResponse.json({ error: "Database not configured" }, { status: 503 }) };
  }

  const rows = await adminQuery<VaultLinkRow>(
    `SELECT project_id, expires_at,
            storyboard_visible, storyboard_comments_allowed,
            fittings_visible, fittings_comments_allowed
     FROM br_vault_links
     WHERE token = ?
     LIMIT 1`,
    [token]
  );

  if (rows.length === 0) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const row = rows[0];

  if (new Date(row.expires_at) < new Date()) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  return {
    session: {
      project_id: row.project_id,
      policy: {
        storyboard_visible:          Boolean(row.storyboard_visible),
        storyboard_comments_allowed: Boolean(row.storyboard_comments_allowed),
        fittings_visible:            Boolean(row.fittings_visible),
        fittings_comments_allowed:   Boolean(row.fittings_comments_allowed),
      },
    },
  };
}
