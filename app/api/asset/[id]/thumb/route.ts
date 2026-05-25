import { NextRequest, NextResponse } from "next/server";
import { resolveVaultToken } from "@/lib/vault-auth";
import { isAdminRequest }    from "@/lib/admin-auth";
import { adminQuery }        from "@/lib/admin-db";

type Params = { id: string };

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<Params> }
) {
  const { id } = await params;
  const assetId = parseInt(id, 10);
  if (isNaN(assetId)) return NextResponse.json({ error: "Not Found" }, { status: 404 });

  const adminAuth = isAdminRequest(req);

  type Row = { project_id: number; thumb_data: Uint8Array | null; image_data: Uint8Array | null; mime_type: string | null };
  const rows = await adminQuery<Row>(
    "SELECT project_id, thumb_data, image_data, mime_type FROM br_assets WHERE id = ? LIMIT 1",
    [assetId]
  );
  if (!rows.length) return NextResponse.json({ error: "Not Found" }, { status: 404 });
  const asset = rows[0];

  if (!adminAuth) {
    const token  = req.nextUrl.searchParams.get("token");
    const result = await resolveVaultToken(token);
    if ("error" in result) return result.error;
    if (!result.session.policy.storyboard_visible) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    if (asset.project_id !== result.session.project_id) return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const data = asset.thumb_data ?? asset.image_data;
  if (!data) return NextResponse.json({ error: "Not Found" }, { status: 404 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new NextResponse(data as any, {
    headers: {
      "Content-Type":  asset.mime_type ?? "image/jpeg",
      "Cache-Control": adminAuth ? "private, max-age=60" : "private, max-age=86400",
    },
  });
}
