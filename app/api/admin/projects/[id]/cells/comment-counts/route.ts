import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest }            from "@/lib/admin-auth";
import { adminQuery, DB_ENABLED }    from "@/lib/admin-db";

type Params = { id: string };

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<Params> }
) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const { id } = await params;
  const pid = parseInt(id, 10);
  if (isNaN(pid)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const rows = await adminQuery<{ cell_index: number; count: number }>(
    `SELECT cell_index, COUNT(*) AS count
     FROM br_cell_comments
     WHERE project_id = ?
     GROUP BY cell_index`,
    [pid]
  );

  // Return as a map: { [cellIndex]: count }
  const counts: Record<number, number> = {};
  for (const row of rows) {
    counts[row.cell_index] = Number(row.count);
  }

  return NextResponse.json({ counts });
}
