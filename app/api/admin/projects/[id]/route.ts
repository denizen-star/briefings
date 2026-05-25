import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest }            from "@/lib/admin-auth";
import { adminQuery, adminExec, DB_ENABLED, toJsonString } from "@/lib/admin-db";

type Params = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Params) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { id } = await params;
  const pid = parseInt(id, 10);
  if (isNaN(pid)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const rows = await adminQuery<Record<string, unknown>>(
    `SELECT p.id, p.title, p.client_name, p.description, p.layout_config, p.theme_config,
            p.sort_order, p.created_at,
            vl.token, vl.expires_at,
            (vl.password_hash IS NOT NULL)    AS has_password,
            vl.storyboard_visible, vl.storyboard_comments_allowed,
            vl.fittings_visible,   vl.fittings_comments_allowed
     FROM br_projects p
     LEFT JOIN br_vault_links vl ON vl.project_id = p.id
     WHERE p.id = ? LIMIT 1`,
    [pid]
  );

  if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const row = rows[0];
  return NextResponse.json({
    project: {
      ...row,
      layout_config: toJsonString(row.layout_config),
      theme_config:  toJsonString(row.theme_config),
      vault_link: row.token
        ? {
            token:                       row.token,
            expires_at:                  row.expires_at,
            has_password:                Boolean(Number(row.has_password)),
            storyboard_visible:          Boolean(Number(row.storyboard_visible          ?? 0)),
            storyboard_comments_allowed: Boolean(Number(row.storyboard_comments_allowed ?? 0)),
            fittings_visible:            Boolean(Number(row.fittings_visible            ?? 0)),
            fittings_comments_allowed:   Boolean(Number(row.fittings_comments_allowed   ?? 0)),
          }
        : null,
    },
  });
}

export async function PUT(req: NextRequest, { params }: Params) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { id } = await params;
  const pid = parseInt(id, 10);
  if (isNaN(pid)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  let body: Record<string, unknown>;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  const updates: string[] = [];
  const values: unknown[] = [];

  for (const field of ["title", "client_name", "description"] as const) {
    if (field in body) {
      updates.push(`\`${field}\` = ?`);
      values.push(body[field]);
    }
  }

  for (const field of ["layout_config", "theme_config"] as const) {
    if (field in body) {
      const raw = body[field];
      if (raw === null) {
        updates.push(`\`${field}\` = ?`);
        values.push(null);
      } else {
        const s = typeof raw === "string" ? raw : JSON.stringify(raw);
        try { JSON.parse(s); } catch {
          return NextResponse.json({ error: `${field} must be valid JSON` }, { status: 400 });
        }
        updates.push(`\`${field}\` = ?`);
        values.push(s);
      }
    }
  }

  if (!updates.length) return NextResponse.json({ error: "No updatable fields" }, { status: 400 });

  values.push(pid);
  await adminExec(`UPDATE br_projects SET ${updates.join(", ")}, updated_at = NOW() WHERE id = ?`, values);

  const updated = await adminQuery<Record<string, unknown>>(
    `SELECT id, title, client_name, description, layout_config, theme_config, updated_at FROM br_projects WHERE id = ? LIMIT 1`,
    [pid]
  );

  if (!updated.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const u = updated[0];
  return NextResponse.json({
    project: {
      ...u,
      layout_config: toJsonString(u.layout_config),
      theme_config:  toJsonString(u.theme_config),
    },
  });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { id } = await params;
  const pid = parseInt(id, 10);
  if (isNaN(pid)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  await adminExec("DELETE FROM br_vault_links  WHERE project_id = ?", [pid]);
  await adminExec("DELETE FROM br_cell_comments WHERE project_id = ?", [pid]);
  await adminExec("DELETE FROM br_project_cells WHERE project_id = ?", [pid]);
  await adminExec("DELETE FROM br_assets        WHERE project_id = ?", [pid]);
  const result = await adminExec("DELETE FROM br_projects WHERE id = ?", [pid]);

  if (!result.rowsAffected) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
