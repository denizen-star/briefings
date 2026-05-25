import { NextRequest, NextResponse } from "next/server";
import { resolveVaultToken } from "@/lib/vault-auth";
import { adminQuery, adminExec } from "@/lib/admin-db";

type Params = { id: string };

type CommentRow = {
  id:         number;
  body:       string;
  author:     "admin" | "client";
  created_at: string;
};

function toApiComment(row: CommentRow) {
  return {
    id:         row.id,
    body:       row.body,
    is_admin:   row.author === "admin",
    created_at: row.created_at,
  };
}

async function resolveFittingProject(fittingId: number): Promise<number | null> {
  const rows = await adminQuery<{ project_id: number }>(
    "SELECT project_id FROM br_fittings WHERE id = ? LIMIT 1",
    [fittingId]
  );
  return rows[0]?.project_id ?? null;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<Params> }
) {
  const { id }   = await params;
  const token    = req.headers.get("x-vault-token");
  const result   = await resolveVaultToken(token);
  if ("error" in result) return result.error;

  if (!result.session.policy.fittings_comments_allowed) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const fittingId  = parseInt(id, 10);
  const projectId  = await resolveFittingProject(fittingId);
  if (projectId !== result.session.project_id) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const rows = await adminQuery<CommentRow>(
    `SELECT id, body, author, created_at
     FROM br_fitting_comments
     WHERE fitting_id = ?
     ORDER BY created_at ASC`,
    [fittingId]
  );
  return NextResponse.json(rows.map(toApiComment));
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<Params> }
) {
  const { id }   = await params;
  const token    = req.headers.get("x-vault-token");
  const result   = await resolveVaultToken(token);
  if ("error" in result) return result.error;

  if (!result.session.policy.fittings_comments_allowed) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const fittingId  = parseInt(id, 10);
  const projectId  = await resolveFittingProject(fittingId);
  if (projectId !== result.session.project_id) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.body?.trim()) {
    return NextResponse.json({ error: "Empty comment" }, { status: 400 });
  }

  const { insertId } = await adminExec(
    `INSERT INTO br_fitting_comments (fitting_id, author, body, created_at)
     VALUES (?, 'client', ?, NOW())`,
    [fittingId, body.body.trim()]
  );

  const rows = await adminQuery<CommentRow>(
    "SELECT id, body, author, created_at FROM br_fitting_comments WHERE id = ? LIMIT 1",
    [insertId]
  );

  const created = rows[0];
  if (!created) return NextResponse.json({ error: "Insert failed" }, { status: 500 });
  return NextResponse.json(toApiComment(created), { status: 201 });
}
