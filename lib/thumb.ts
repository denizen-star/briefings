/**
 * lib/thumb.ts — server-side Sharp image helpers. Node runtime only.
 *
 * generateThumb()          — 400px JPEG from base64 data URI (br_assets)
 * normalizeFittingImage()  — EXIF-rotate + resize to 2000px WebP (br_fittings)
 * generateFittingThumb()   — 600px WebP thumbnail (br_fittings)
 *
 * Returns null on failure — callers must treat null as non-fatal.
 */

export const THUMB_MAX_PX = 400;
const THUMB_QUALITY = 75;

export type ThumbResult = {
  dataUri: string;
  mime:    string;
};

export async function generateThumb(dataUri: string): Promise<ThumbResult | null> {
  const match = dataUri.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
  if (!match) return null;

  let inputBuffer: Buffer;
  try {
    inputBuffer = Buffer.from(match[2], "base64");
  } catch {
    return null;
  }

  try {
    const sharp = (await import("sharp")).default;
    const outputBuffer = await sharp(inputBuffer)
      .resize(THUMB_MAX_PX, THUMB_MAX_PX, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: THUMB_QUALITY, mozjpeg: true })
      .toBuffer();
    return {
      dataUri: `data:image/jpeg;base64,${outputBuffer.toString("base64")}`,
      mime:    "image/jpeg",
    };
  } catch {
    return null;
  }
}

export async function normalizeFittingImage(buffer: Buffer): Promise<Buffer | null> {
  try {
    const sharp = (await import("sharp")).default;
    return await sharp(buffer)
      .rotate()
      .resize(2000, 2000, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return null;
  }
}

export async function generateFittingThumb(buffer: Buffer): Promise<Buffer | null> {
  try {
    const sharp = (await import("sharp")).default;
    return await sharp(buffer)
      .rotate()
      .resize(600, 600, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 75 })
      .toBuffer();
  } catch {
    return null;
  }
}
