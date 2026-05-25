import { NextRequest, NextResponse } from "next/server";
import { resolveVaultToken } from "@/lib/vault-auth";
import { adminQuery } from "@/lib/admin-db";

type Params = { id: string };

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<Params> }
) {
  const { id }   = await params;
  const token    = req.nextUrl.searchParams.get("token");
  const result   = await resolveVaultToken(token);
  if ("error" in result) return result.error;

  if (!result.session.policy.fittings_visible) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  type Row = {
    project_id:  number;
    thumb_data:  Uint8Array | null;
    image_data:  Uint8Array | null;
    mime_type:   string | null;
  };
  const rows = await adminQuery<Row>(
    "SELECT project_id, thumb_data, image_data, mime_type FROM br_fittings WHERE id = ? LIMIT 1",
    [parseInt(id, 10)]
  );

  if (rows.length === 0) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const fitting = rows[0];

  if (fitting.project_id !== result.session.project_id) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const data = fitting.thumb_data ?? fitting.image_data;
  if (!data) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new NextResponse(data as any, {
    headers: {
      "Content-Type":  fitting.mime_type ?? "image/jpeg",
      "Cache-Control": "private, max-age=86400",
    },
  });
}
