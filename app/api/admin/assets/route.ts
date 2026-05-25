import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest }            from "@/lib/admin-auth";
import { adminQuery, DB_ENABLED }    from "@/lib/admin-db";

type AssetRow = {
  id:         number;
  project_id: number;
  alt_text:   string | null;
  caption:    string | null;
  width:      number | null;
  height:     number | null;
  mime_type:  string | null;
  sort_order: number;
};

/** GET /api/admin/assets?project_id=N — list all assets for a project */
export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  const pid = parseInt(req.nextUrl.searchParams.get("project_id") ?? "", 10);
  if (isNaN(pid)) return NextResponse.json({ error: "project_id required" }, { status: 400 });

  const assets = await adminQuery<AssetRow>(
    `SELECT id, project_id, alt_text, caption, width, height, mime_type, sort_order
     FROM br_assets
     WHERE project_id = ?
     ORDER BY sort_order ASC, id ASC`,
    [pid]
  );

  return NextResponse.json({ assets });
}
