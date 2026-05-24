/**
 * Storyboard Row Layout Definitions
 *
 * Each RowPattern describes one horizontal row: cell count + aspect ratios.
 * layout_config stored in br_projects.layout_config (JSON):
 *   { rows: [{ id, pattern, rowLayout?, rowBandMaxPx?, ... }], rowBandMaxPx?: number }
 *
 * Cell indices are row-major: row 0 cells first, then row 1, etc.
 * getCellCount() gives total cells = highest valid cell_index + 1.
 *
 * rowLayout values:
 *   'justified' — Flickr-style rows (storyboard-justified-rows.ts)
 *   'bands'     — fixed-height band (default)
 */

import type { CSSProperties } from "react";

export const SB_ROW_BAND_HEIGHT  = "clamp(200px, min(36dvh, 52vw), 540px)";
export const SB_ROW_GAP          = "6px";
export const SB_MEDIA_RADIUS     = "6px";

export function storyboardMediaClipStyle(radius: string): CSSProperties {
  return {
    position:     "absolute",
    inset:        0,
    overflow:     "hidden",
    borderRadius: radius,
    clipPath:     `inset(0 round ${radius})`,
  };
}

export function flexWeightFromCellAspect(aspectW: number, aspectH: number): number {
  return aspectH > 0 ? aspectW / aspectH : 1;
}

export function flexWeightForBandCell(
  asset:   { width?: number | null; height?: number | null } | null | undefined,
  aspectW: number,
  aspectH: number
): number {
  const w = asset?.width;
  const h = asset?.height;
  if (w != null && h != null && w > 0 && h > 0) return w / h;
  return flexWeightFromCellAspect(aspectW, aspectH);
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type CellType = "landscape" | "portrait" | "square" | "hero";

export type CellDef = {
  type:    CellType;
  aspectW: number;
  aspectH: number;
};

export type RowPattern = {
  id:               string;
  label:            string;
  cells:            CellDef[];
  equalColumnWidth?: boolean;
};

export type StoryboardRowLayoutMode = "bands" | "justified";

export type LayoutConfig = {
  rows:          LayoutRow[];
  rowBandMaxPx?: number;
};

export type LayoutRow = {
  id:            string;
  pattern:       string;
  rowLayout?:    StoryboardRowLayoutMode;
  bg?:           string;
  title?:        string;
  description?:  string;
  caption_mode?: "row" | "cells";
  rowBandMaxPx?: number;
};

export function effectiveCaptionMode(row: LayoutRow): "row" | "cells" {
  if (row.caption_mode === "row" || row.caption_mode === "cells") return row.caption_mode;
  return row.description?.trim() ? "row" : "cells";
}

export const DEFAULT_ROW_BAND_MAX_PX   = 350;
export const ROW_BAND_MAX_EDIT_MIN_PX  = 200;
export const ROW_BAND_MAX_EDIT_MAX_PX  = 560;

export function isJustifiedRow(row: LayoutRow): boolean {
  return row.rowLayout === "justified";
}

export function readRowLayout(row: LayoutRow): StoryboardRowLayoutMode {
  return row.rowLayout === "justified" ? "justified" : "bands";
}

export function clampRowBandMaxPx(n: number): number {
  return Math.min(ROW_BAND_MAX_EDIT_MAX_PX, Math.max(ROW_BAND_MAX_EDIT_MIN_PX, Math.round(n)));
}

export function readRowBandMaxPxFromConfig(config: LayoutConfig): number | undefined {
  const n = config.rowBandMaxPx;
  if (typeof n !== "number" || !Number.isFinite(n)) return undefined;
  return clampRowBandMaxPx(n);
}

export function effectiveJustifiedBandMaxPx(
  row:    LayoutRow,
  config: LayoutConfig
): number | undefined {
  const pr = row.rowBandMaxPx;
  if (typeof pr === "number" && Number.isFinite(pr)) return clampRowBandMaxPx(pr);
  return readRowBandMaxPxFromConfig(config);
}

export function layoutConfigRowBandVars(
  config: LayoutConfig
): Record<string, string> | undefined {
  const max = readRowBandMaxPxFromConfig(config);
  if (max == null) return undefined;
  return { "--sb-row-band-max": `${max}px` };
}

// ─── Pattern definitions ──────────────────────────────────────────────────────

const L: CellDef = { type: "landscape", aspectW: 4,  aspectH: 3 };
const P: CellDef = { type: "portrait",  aspectW: 3,  aspectH: 4 };
const S: CellDef = { type: "square",    aspectW: 1,  aspectH: 1 };
const H: CellDef = { type: "hero",      aspectW: 16, aspectH: 9 };

export const ROW_PATTERNS: RowPattern[] = [
  { id: "0-text",      label: "Text Only (Title Slide)",           cells: [] },
  { id: "1-hero",      label: "1 × Cinematic (16:9)",              cells: [H] },
  { id: "1-landscape", label: "1 × Landscape (4:3)",               cells: [L] },
  { id: "1-portrait",  label: "1 × Portrait (3:4)",                cells: [P] },
  { id: "1-square",    label: "1 × Square",                        cells: [S] },

  { id: "2-landscape",            label: "2 × Landscape",          cells: [L, L], equalColumnWidth: true },
  { id: "2-portrait",             label: "2 × Portrait",           cells: [P, P], equalColumnWidth: true },
  { id: "2-square",               label: "2 × Square",             cells: [S, S], equalColumnWidth: true },
  { id: "1-portrait-1-landscape", label: "Portrait + Landscape",   cells: [P, L], equalColumnWidth: false },
  { id: "1-landscape-1-portrait", label: "Landscape + Portrait",   cells: [L, P], equalColumnWidth: false },
  { id: "1-portrait-1-square",    label: "Portrait + Square",      cells: [P, S], equalColumnWidth: false },

  { id: "3-landscape",            label: "3 × Landscape",          cells: [L, L, L], equalColumnWidth: true },
  { id: "3-portrait",             label: "3 × Portrait",           cells: [P, P, P], equalColumnWidth: true },
  { id: "3-square",               label: "3 × Square",             cells: [S, S, S], equalColumnWidth: true },
  { id: "2-portrait-1-landscape", label: "2 Portrait + 1 Landscape", cells: [P, P, L], equalColumnWidth: false },
  { id: "1-landscape-2-portrait", label: "1 Landscape + 2 Portrait", cells: [L, P, P], equalColumnWidth: false },
  { id: "1-portrait-1-landscape-1-portrait", label: "Portrait · Landscape · Portrait", cells: [P, L, P], equalColumnWidth: false },

  { id: "4-portrait",  label: "4 × Portrait",                      cells: [P, P, P, P], equalColumnWidth: true },
  { id: "4-landscape", label: "4 × Landscape",                     cells: [L, L, L, L], equalColumnWidth: true },
  { id: "4-square",    label: "4 × Square",                        cells: [S, S, S, S], equalColumnWidth: true },
];

export const PATTERN_MAP: Record<string, RowPattern> = Object.fromEntries(
  ROW_PATTERNS.map((p) => [p.id, p])
);

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function getCellCount(rows: LayoutRow[]): number {
  return rows.reduce((count, row) => {
    const pattern = PATTERN_MAP[row.pattern];
    return count + (pattern?.cells.length ?? 0);
  }, 0);
}

export function getRowCells(pattern: string): CellDef[] {
  return PATTERN_MAP[pattern]?.cells ?? [];
}

export function getRowStartIndex(rows: LayoutRow[], rowIndex: number): number {
  return rows.slice(0, rowIndex).reduce((count, row) => {
    const pattern = PATTERN_MAP[row.pattern];
    return count + (pattern?.cells.length ?? 0);
  }, 0);
}

export function newRowId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
