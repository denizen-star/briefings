import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest }            from "@/lib/admin-auth";
import { adminQuery, adminExec, DB_ENABLED } from "@/lib/admin-db";

type Params = { params: Promise<{ id: string }> };

type CellInput = {
  cell_index:   number;
  asset_id?:    number | null;
  title?:       string | null;
  description?: string | null;
};

type CellRow = {
  cell_index:        number;
  asset_id:          number | null;
  cell_title:        string | null;
  cell_description:  string | null;
};

export async function GET(req: NextRequest, { params }: Params) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { id } = await params;
  const pid = parseInt(id, 10);
  if (isNaN(pid)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const rows = await adminQuery<CellRow>(
    `SELECT cell_index, asset_id, cell_title, cell_description
     FROM br_project_cells
     WHERE project_id = ?
     ORDER BY cell_index ASC`,
    [pid]
  );

  return NextResponse.json({
    cells: rows.map((r) => ({
      cell_index:  r.cell_index,
      asset_id:    r.asset_id,
      title:       r.cell_title,
      description: r.cell_description,
    })),
  });
}

export async function PUT(req: NextRequest, { params }: Params) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { id } = await params;
  const pid = parseInt(id, 10);
  if (isNaN(pid)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  let body: { cells?: unknown };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  if (!Array.isArray(body.cells)) {
    return NextResponse.json({ error: "cells must be an array" }, { status: 400 });
  }

  const cells = body.cells as CellInput[];

  for (const cell of cells) {
    const cellTitle       = typeof cell.title       === "string" && cell.title.trim()       ? cell.title.trim().slice(0, 500)       : null;
    const cellDescription = typeof cell.description === "string" && cell.description.trim() ? cell.description.trim().slice(0, 2000) : null;

    await adminExec(
      `INSERT INTO br_project_cells (project_id, cell_index, asset_id, cell_title, cell_description)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         asset_id         = VALUES(asset_id),
         cell_title       = VALUES(cell_title),
         cell_description = VALUES(cell_description),
         updated_at       = NOW()`,
      [pid, cell.cell_index, cell.asset_id ?? null, cellTitle, cellDescription]
    );
  }

  const updated = await adminQuery<CellRow>(
    `SELECT cell_index, asset_id, cell_title, cell_description
     FROM br_project_cells
     WHERE project_id = ?
     ORDER BY cell_index ASC`,
    [pid]
  );

  return NextResponse.json({
    cells: updated.map((r) => ({
      cell_index:  r.cell_index,
      asset_id:    r.asset_id,
      title:       r.cell_title,
      description: r.cell_description,
    })),
  });
}
