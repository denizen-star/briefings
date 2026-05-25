/**
 * POST   /api/admin/vault-links
 *   Body: { project_id, expires_at, password?,
 *            storyboard_visible?, storyboard_comments_allowed?,
 *            fittings_visible?,   fittings_comments_allowed? }
 *   Generates a random 32-char hex token; bcrypt hashes optional password;
 *   deletes any existing link for this project (one link per project); inserts new row.
 *   Publish gate: 400 when no tab would show for the client.
 *
 * PATCH  /api/admin/vault-links?project_id=N
 *   Body: partial policy flags — updates without rotating token.
 *
 * DELETE /api/admin/vault-links?project_id=N
 *   Unpublish (removes vault link row).
 */

export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { isAdminRequest }                               from "@/lib/admin-auth";
import { adminQuery, adminExec, DB_ENABLED }            from "@/lib/admin-db";
import { projectHasStoryboardMedia, getFittingsForVault } from "@/lib/projects";

const SITE_URL      = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const BCRYPT_ROUNDS = 10;

// ─── Publish gate ─────────────────────────────────────────────────────────────

async function checkPublishGate(
  projectId:          number,
  storyboard_visible: boolean,
  fittings_visible:   boolean
): Promise<string | null> {
  const [hasStoryboard, fittings] = await Promise.all([
    storyboard_visible ? projectHasStoryboardMedia(projectId) : Promise.resolve(false),
    fittings_visible   ? getFittingsForVault(projectId)       : Promise.resolve([]),
  ]);

  const storyboardWouldShow = storyboard_visible && hasStoryboard;
  const fittingsWouldShow   = fittings_visible   && fittings.length > 0;

  if (storyboardWouldShow || fittingsWouldShow) return null;

  const reasons: string[] = [];
  if (!storyboard_visible && !fittings_visible) {
    reasons.push("enable at least one tab");
  } else {
    if (storyboard_visible  && !hasStoryboard)      reasons.push("storyboard has no media yet");
    if (fittings_visible    && !fittings.length)    reasons.push("Brief Review has no photos yet");
  }
  return `Cannot publish: ${reasons.join("; ")}.`;
}

// ─── POST ────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const {
    project_id,
    expires_at,
    password,
    storyboard_comments_allowed = false,
    fittings_visible            = false,
    fittings_comments_allowed   = false,
  } = body as Record<string, unknown>;

  const storyboard_visible =
    "storyboard_visible" in body ? Boolean(body.storyboard_visible) : true;

  if (!project_id || isNaN(Number(project_id))) {
    return NextResponse.json({ error: "project_id is required" }, { status: 400 });
  }
  if (!expires_at) {
    return NextResponse.json({ error: "expires_at is required" }, { status: 400 });
  }

  const dateStr    = String(expires_at).includes("T")
    ? String(expires_at)
    : `${expires_at}T23:59:59.000Z`;
  const expiresDate = new Date(dateStr);
  if (isNaN(expiresDate.getTime()) || expiresDate <= new Date()) {
    return NextResponse.json({ error: "expires_at must be a future date" }, { status: 400 });
  }

  const pid = Number(project_id);
  const projectRows = await adminQuery<{ id: number }>(
    "SELECT id FROM br_projects WHERE id = ? LIMIT 1",
    [pid]
  );
  if (projectRows.length === 0) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const gateError = await checkPublishGate(pid, storyboard_visible, Boolean(fittings_visible));
  if (gateError) {
    return NextResponse.json({ error: gateError }, { status: 400 });
  }

  const passwordHash = typeof password === "string" && password.trim()
    ? await bcrypt.hash(password.trim(), BCRYPT_ROUNDS)
    : null;

  const token = crypto.randomUUID().replace(/-/g, "");

  await adminExec("DELETE FROM br_vault_links WHERE project_id = ?", [pid]);

  const expiresStr = expiresDate.toISOString().slice(0, 19).replace("T", " ");

  await adminExec(
    `INSERT INTO br_vault_links
       (project_id, token, expires_at, password_hash,
        storyboard_visible, storyboard_comments_allowed,
        fittings_visible,   fittings_comments_allowed)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      pid, token, expiresStr, passwordHash,
      storyboard_visible          ? 1 : 0,
      storyboard_comments_allowed ? 1 : 0,
      Boolean(fittings_visible)   ? 1 : 0,
      fittings_comments_allowed   ? 1 : 0,
    ]
  );

  return NextResponse.json(
    {
      token,
      url:                         `${SITE_URL}/vault/${token}`,
      expires_at:                  expiresDate.toISOString(),
      has_password:                passwordHash !== null,
      storyboard_visible:          storyboard_visible,
      storyboard_comments_allowed: Boolean(storyboard_comments_allowed),
      fittings_visible:            Boolean(fittings_visible),
      fittings_comments_allowed:   Boolean(fittings_comments_allowed),
    },
    { status: 201 }
  );
}

// ─── PATCH ───────────────────────────────────────────────────────────────────

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const pid = parseInt(req.nextUrl.searchParams.get("project_id") ?? "", 10);
  if (isNaN(pid)) return NextResponse.json({ error: "project_id is required" }, { status: 400 });

  const body = await req.json().catch(() => ({})) as Record<string, unknown>;

  type LinkRow = {
    storyboard_visible: number; storyboard_comments_allowed: number;
    fittings_visible:   number; fittings_comments_allowed:   number;
  };
  const existing = await adminQuery<LinkRow>(
    `SELECT storyboard_visible, storyboard_comments_allowed,
            fittings_visible, fittings_comments_allowed
     FROM br_vault_links WHERE project_id = ? LIMIT 1`,
    [pid]
  );
  if (existing.length === 0) {
    return NextResponse.json({ error: "No active vault link found" }, { status: 404 });
  }

  const cur = existing[0];
  const sv  = "storyboard_visible"          in body ? Boolean(body.storyboard_visible)          : Boolean(cur.storyboard_visible);
  const sca = "storyboard_comments_allowed" in body ? Boolean(body.storyboard_comments_allowed) : Boolean(cur.storyboard_comments_allowed);
  const fv  = "fittings_visible"            in body ? Boolean(body.fittings_visible)            : Boolean(cur.fittings_visible);
  const fca = "fittings_comments_allowed"   in body ? Boolean(body.fittings_comments_allowed)   : Boolean(cur.fittings_comments_allowed);

  await adminExec(
    `UPDATE br_vault_links
     SET storyboard_visible = ?, storyboard_comments_allowed = ?,
         fittings_visible   = ?, fittings_comments_allowed   = ?
     WHERE project_id = ?`,
    [sv ? 1 : 0, sca ? 1 : 0, fv ? 1 : 0, fca ? 1 : 0, pid]
  );

  return NextResponse.json({ storyboard_visible: sv, storyboard_comments_allowed: sca, fittings_visible: fv, fittings_comments_allowed: fca });
}

// ─── DELETE ───────────────────────────────────────────────────────────────────

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const pid = parseInt(req.nextUrl.searchParams.get("project_id") ?? "", 10);
  if (isNaN(pid)) return NextResponse.json({ error: "project_id is required" }, { status: 400 });

  await adminExec("DELETE FROM br_vault_links WHERE project_id = ?", [pid]);
  return NextResponse.json({ ok: true });
}
