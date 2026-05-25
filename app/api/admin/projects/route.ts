import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest }            from "@/lib/admin-auth";
import { adminExec, adminQuery, DB_ENABLED } from "@/lib/admin-db";
import { getAdminProjects }          from "@/lib/projects";

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  const projects = await getAdminProjects();
  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const body = await req.json().catch(() => null);
  const { title, client_name, description } = body ?? {};

  if (!title?.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const { insertId } = await adminExec(
    `INSERT INTO br_projects (title, client_name, description, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, 0, NOW(), NOW())`,
    [title.trim(), client_name?.trim() || null, description?.trim() || null]
  );

  const rows = await adminQuery<{ id: number; title: string; client_name: string | null }>(
    "SELECT id, title, client_name FROM br_projects WHERE id = ? LIMIT 1",
    [insertId]
  );

  return NextResponse.json(rows[0] ?? { id: Number(insertId), title: title.trim() }, { status: 201 });
}
