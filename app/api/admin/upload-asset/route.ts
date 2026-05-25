export const runtime = "nodejs";

import { NextRequest, NextResponse }   from "next/server";
import { isAdminRequest }              from "@/lib/admin-auth";
import { adminExec, adminQuery, DB_ENABLED } from "@/lib/admin-db";

const MAX_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_THUMB_PX = 400;
const THUMB_QUALITY = 75;
const FULL_MAX_PX   = 2400;

/** POST /api/admin/upload-asset
 * Body: multipart/form-data  { project_id, file }
 * Returns: { asset: { id, project_id, width, height, mime_type } }
 */
export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!DB_ENABLED)          return NextResponse.json({ error: "Database not configured" }, { status: 503 });

  let formData: FormData;
  try { formData = await req.formData(); }
  catch { return NextResponse.json({ error: "Invalid form data" }, { status: 400 }); }

  const pid = parseInt(formData.get("project_id") as string ?? "", 10);
  if (isNaN(pid)) return NextResponse.json({ error: "project_id required" }, { status: 400 });

  const file = formData.get("file");
  if (!(file instanceof Blob)) return NextResponse.json({ error: "file required" }, { status: 400 });
  if (file.size > MAX_BYTES)   return NextResponse.json({ error: "File too large (max 20 MB)" }, { status: 413 });

  const rawBuffer = Buffer.from(await file.arrayBuffer());

  // Verify project exists
  const projectRows = await adminQuery<{ id: number }>(
    "SELECT id FROM br_projects WHERE id = ? LIMIT 1", [pid]
  );
  if (!projectRows.length) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  // Process with Sharp
  const sharp = (await import("sharp")).default;
  let fullBuffer: Buffer;
  let thumbBuffer: Buffer;
  let width:  number;
  let height: number;
  let mimeType: string;

  try {
    const meta = await sharp(rawBuffer).metadata();
    mimeType = `image/${meta.format ?? "jpeg"}`;

    fullBuffer = await sharp(rawBuffer)
      .rotate()
      .resize(FULL_MAX_PX, FULL_MAX_PX, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();

    const fullMeta = await sharp(fullBuffer).metadata();
    width  = fullMeta.width  ?? 0;
    height = fullMeta.height ?? 0;
    mimeType = "image/jpeg";

    thumbBuffer = await sharp(rawBuffer)
      .rotate()
      .resize(MAX_THUMB_PX, MAX_THUMB_PX, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: THUMB_QUALITY, mozjpeg: true })
      .toBuffer();
  } catch (err) {
    console.error("[upload-asset] Sharp error", err);
    return NextResponse.json({ error: "Failed to process image" }, { status: 422 });
  }

  const { insertId } = await adminExec(
    `INSERT INTO br_assets (project_id, mime_type, width, height, image_data, thumb_data, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, NOW(), NOW())`,
    [pid, mimeType, width, height, fullBuffer, thumbBuffer]
  );

  return NextResponse.json({
    asset: { id: Number(insertId), project_id: pid, width, height, mime_type: mimeType },
  }, { status: 201 });
}
