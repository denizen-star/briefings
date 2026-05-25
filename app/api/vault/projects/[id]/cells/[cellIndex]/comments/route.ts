import { NextRequest, NextResponse } from "next/server";
import { resolveVaultToken } from "@/lib/vault-auth";
import { adminQuery, adminExec } from "@/lib/admin-db";

type Params = { id: string; cellIndex: string };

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

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<Params> }
) {
  const { id, cellIndex } = await params;
  const token  = req.headers.get("x-vault-token");
  const result = await resolveVaultToken(token);
  if ("error" in result) return result.error;

  const projectId = parseInt(id, 10);
  if (result.session.project_id !== projectId) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }
  if (!result.session.policy.storyboard_comments_allowed) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const ci   = parseInt(cellIndex, 10);
  const rows = await adminQuery<CommentRow>(
    `SELECT id, body, author, created_at
     FROM br_cell_comments
     WHERE project_id = ? AND cell_index = ?
     ORDER BY created_at ASC`,
    [projectId, ci]
  );
  return NextResponse.json(rows.map(toApiComment));
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<Params> }
) {
  const { id, cellIndex } = await params;
  const token  = req.headers.get("x-vault-token");
  const result = await resolveVaultToken(token);
  if ("error" in result) return result.error;

  const projectId = parseInt(id, 10);
  if (result.session.project_id !== projectId) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }
  if (!result.session.policy.storyboard_comments_allowed) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.body?.trim()) {
    return NextResponse.json({ error: "Empty comment" }, { status: 400 });
  }

  const ci               = parseInt(cellIndex, 10);
  const { insertId }     = await adminExec(
    `INSERT INTO br_cell_comments (project_id, cell_index, author, body, created_at)
     VALUES (?, ?, 'client', ?, NOW())`,
    [projectId, ci, body.body.trim()]
  );

  const rows = await adminQuery<CommentRow>(
    "SELECT id, body, author, created_at FROM br_cell_comments WHERE id = ? LIMIT 1",
    [insertId]
  );

  const created = rows[0];
  if (!created) return NextResponse.json({ error: "Insert failed" }, { status: 500 });
  return NextResponse.json(toApiComment(created), { status: 201 });
}
