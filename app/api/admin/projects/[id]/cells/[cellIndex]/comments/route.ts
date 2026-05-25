import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest }            from "@/lib/admin-auth";
import { adminQuery, adminExec, DB_ENABLED } from "@/lib/admin-db";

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
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { id, cellIndex } = await params;
  const projectId = parseInt(id, 10);
  const ci        = parseInt(cellIndex, 10);
  if (isNaN(projectId) || isNaN(ci)) return NextResponse.json({ error: "Invalid params" }, { status: 400 });

  let rows: CommentRow[];
  try {
    rows = await adminQuery<CommentRow>(
      `SELECT id, body, author, created_at
       FROM br_cell_comments
       WHERE project_id = ? AND cell_index = ?
       ORDER BY created_at ASC`,
      [projectId, ci]
    );
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 503 });
  }

  return NextResponse.json({ comments: rows.map(toApiComment) });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<Params> }
) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { id, cellIndex } = await params;
  const projectId = parseInt(id, 10);
  const ci        = parseInt(cellIndex, 10);
  if (isNaN(projectId) || isNaN(ci)) return NextResponse.json({ error: "Invalid params" }, { status: 400 });

  let body: { body?: string };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  const text = typeof body.body === "string" ? body.body.trim().slice(0, 2000) : "";
  if (!text) return NextResponse.json({ error: "Empty comment" }, { status: 400 });

  let insertId: string;
  try {
    ({ insertId } = await adminExec(
      `INSERT INTO br_cell_comments (project_id, cell_index, author, body, created_at)
       VALUES (?, ?, 'admin', ?, NOW())`,
      [projectId, ci, text]
    ));
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 503 });
  }

  let rows: CommentRow[];
  try {
    rows = await adminQuery<CommentRow>(
      "SELECT id, body, author, created_at FROM br_cell_comments WHERE id = ? LIMIT 1",
      [insertId]
    );
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 503 });
  }

  const created = rows[0];
  if (!created) return NextResponse.json({ error: "Insert failed" }, { status: 500 });
  return NextResponse.json({ comment: toApiComment(created) }, { status: 201 });
}
