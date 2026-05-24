/**
 * Flickr-style justified rows for storyboard layouts (rowLayout: 'justified').
 * Line breaks use media aspect ratios; caption height tightens break threshold
 * so rows don't pack too dense when copy sits under each tile.
 */

import type { CellDef } from "@/lib/storyboard-layouts";
import { DEFAULT_ROW_BAND_MAX_PX } from "@/lib/storyboard-layouts";

export type JustifiedPackItem = {
  cellIndex:         number;
  aspectRatio:       number;
  captionReservePx:  number;
};

export type JustifiedRowResult = {
  cellIndices:    number[];
  rowMediaHeight: number;
  widthsPx:       number[];
};

export function justifiedCaptionReservePx(
  title:       string | null | undefined,
  description: string | null | undefined
): number {
  const t = title?.trim();
  const d = description?.trim();
  if (!t && !d) return 0;
  let h = 0;
  if (t) h += 22;
  if (d) h += 36;
  return h;
}

function mediaAspectRatio(
  cellDef:  CellDef,
  asset:    { width?: number | null; height?: number | null } | null | undefined,
  hasAsset: boolean,
  isVideo:  boolean
): number {
  if (!hasAsset) return cellDef.aspectW / cellDef.aspectH;
  const w = asset?.width;
  const h = asset?.height;
  if (w != null && h != null && w > 0 && h > 0) return w / h;
  if (isVideo) return 16 / 9;
  return cellDef.aspectW / cellDef.aspectH;
}

export function buildJustifiedPackItems(
  cellIndices:  number[],
  cellDefs:     CellDef[],
  getAssignment: (cellIndex: number) =>
    | { title: string | null; description: string | null; asset_id: number | null }
    | undefined,
  getAsset: (assetId: number) =>
    | { width?: number | null; height?: number | null; file_path?: string | null }
    | null
    | undefined,
  isVideoPath: (path: string) => boolean
): JustifiedPackItem[] {
  return cellIndices.map((cellIndex, i) => {
    const def  = cellDefs[i] ?? cellDefs[cellDefs.length - 1]!;
    const a    = getAssignment(cellIndex);
    const aid  = a?.asset_id ?? null;
    const meta = aid !== null ? getAsset(aid) : null;
    const path = meta?.file_path ?? "";
    const isVid = Boolean(path && isVideoPath(path));
    const ar   = mediaAspectRatio(def!, meta, aid !== null, isVid);
    const cap  = justifiedCaptionReservePx(a?.title, a?.description);
    return { cellIndex, aspectRatio: ar, captionReservePx: cap };
  });
}

function rowMediaHeightForItems(
  row:            JustifiedPackItem[],
  containerWidth: number,
  gapH:           number
): number {
  const n    = row.length;
  if (n === 0) return 0;
  const sumR = row.reduce((s, it) => s + it.aspectRatio, 0);
  return (containerWidth - (n - 1) * gapH) / sumR;
}

function finalizeJustifiedRow(
  row:            JustifiedPackItem[],
  containerWidth: number,
  gapH:           number,
  maxMediaHeight: number
): JustifiedRowResult {
  const n    = row.length;
  const sumR = row.reduce((s, it) => s + it.aspectRatio, 0);
  let h      = (containerWidth - (n - 1) * gapH) / sumR;
  if (h > maxMediaHeight) h = maxMediaHeight;
  let widthsPx = row.map((it) => it.aspectRatio * h);
  const innerW = containerWidth - (n - 1) * gapH;
  const sumW   = widthsPx.reduce((a, b) => a + b, 0);
  if (sumW > 0 && sumW < innerW - 0.5) {
    const scale = innerW / sumW;
    widthsPx    = widthsPx.map((w) => w * scale);
  }
  return {
    cellIndices:    row.map((it) => it.cellIndex),
    rowMediaHeight: h,
    widthsPx,
  };
}

export function packIntoJustifiedRows(
  items:          JustifiedPackItem[],
  containerWidth: number,
  gapH:           number,
  targetMediaHeight: number,
  maxMediaHeight: number
): JustifiedRowResult[] {
  if (items.length === 0 || containerWidth <= 0) return [];
  const out: JustifiedRowResult[] = [];
  let row: JustifiedPackItem[]    = [];

  function flush() {
    if (row.length === 0) return;
    out.push(finalizeJustifiedRow(row, containerWidth, gapH, maxMediaHeight));
    row = [];
  }

  for (const item of items) {
    const tryRow = [...row, item];
    const hMedia = rowMediaHeightForItems(tryRow, containerWidth, gapH);
    const maxCap = Math.max(0, ...tryRow.map((it) => it.captionReservePx));
    const minBreakH = Math.max(
      60,
      Math.max(100, targetMediaHeight * 0.42) -
        Math.min(maxCap * 0.35, targetMediaHeight * 0.2)
    );
    if (hMedia < minBreakH && row.length >= 1) {
      flush();
      row = [item];
    } else {
      row = tryRow;
    }
  }
  flush();
  return out;
}

export function justifiedTargetMediaHeightPx(rowBandMaxPx: number | undefined): number {
  return rowBandMaxPx ?? DEFAULT_ROW_BAND_MAX_PX;
}

export function justifiedIgnoreRowBandMax(): boolean {
  return process.env.NEXT_PUBLIC_SB_JUSTIFIED_IGNORE_ROW_BAND_MAX === "true";
}

export function justifiedMaxMediaHeightForPack(rowBandMaxPx: number | undefined): number {
  if (justifiedIgnoreRowBandMax()) return Number.MAX_SAFE_INTEGER;
  return rowBandMaxPx ?? justifiedTargetMediaHeightPx(rowBandMaxPx);
}

export function justifiedFlexGrowWeight(widthPx: number, rowMediaHeight: number): number {
  const h = rowMediaHeight > 0 ? rowMediaHeight : 1;
  const w = widthPx > 0 ? widthPx : 1;
  return w / h;
}
