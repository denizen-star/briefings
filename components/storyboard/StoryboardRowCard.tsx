"use client";

import { useState, useRef, useEffect } from "react";
import {
  ROW_PATTERNS,
  isJustifiedRow,
  readRowLayout,
  effectiveCaptionMode,
  effectiveJustifiedBandMaxPx,
  PATTERN_MAP,
  type LayoutRow,
  type CellDef,
  type StoryboardRowLayoutMode,
} from "@/lib/storyboard-layouts";
import { BG_PALETTE }              from "@/lib/storyboard-theme";
import StoryboardEditorCell    from "@/components/storyboard/StoryboardEditorCell";
import StoryboardJustifiedBand from "@/components/storyboard/StoryboardJustifiedBand";
import type { AssetRow, CellState } from "@/components/storyboard/storyboard-editor-types";

type Props = {
  row:         LayoutRow;
  rowIndex:    number;
  startIdx:    number;
  cellDefs:    CellDef[];
  cells:       Map<number, CellState>;
  assetLookup: Map<number, AssetRow>;
  storyBandMaxPx:          number;
  previewTitleCol:         string;
  previewDescCol:          string;
  pageBg:                  string;
  isExpanded:              boolean;
  onToggleExpanded:        () => void;
  onChangePattern:         (patternId: string) => void;
  onChangeLayoutMode:      (mode: StoryboardRowLayoutMode) => void;
  onChangeJustifiedBandMax:(raw: string) => void;
  onCycleRowBg:            () => void;
  onSetRowBg:              (bg: string | undefined) => void;
  onChangeRowTitle:        (value: string) => void;
  onChangeRowDescription:  (value: string) => void;
  onChangeRowCaptionMode:  (mode: "row" | "cells") => void;
  onRemoveRow:             () => void;
  onCellTitleChange:       (cellIndex: number, val: string) => void;
  onCellDescriptionChange: (cellIndex: number, val: string) => void;
  onCellClick:             (cellIndex: number, assetId: number | null) => void;
};

const selectStyle: React.CSSProperties = {
  background: "#fafafa", border: "1px solid #e5e5e5", borderRadius: "5px",
  color: "#171717", fontSize: "0.75rem", padding: "4px 8px",
  outline: "none", cursor: "pointer",
};

export default function StoryboardRowCard({
  row, rowIndex, startIdx, cellDefs, cells, assetLookup,
  storyBandMaxPx, previewTitleCol, previewDescCol, pageBg,
  isExpanded, onToggleExpanded, onChangePattern, onChangeLayoutMode,
  onChangeJustifiedBandMax, onCycleRowBg, onSetRowBg,
  onChangeRowTitle, onChangeRowDescription, onChangeRowCaptionMode,
  onRemoveRow, onCellTitleChange, onCellDescriptionChange, onCellClick,
}: Props) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const paletteRef  = useRef<HTMLDivElement>(null);
  const dotBtnRef   = useRef<HTMLButtonElement>(null);

  const captionMode       = effectiveCaptionMode(row);
  const suppressCellCopy  = captionMode === "row";
  const mediaBg           = row.bg ?? pageBg;
  const resolvedBandMaxPx = effectiveJustifiedBandMaxPx(row, { rows: [], rowBandMaxPx: storyBandMaxPx });

  useEffect(() => {
    if (!paletteOpen) return;
    function onPointerDown(e: PointerEvent) {
      if (
        paletteRef.current && !paletteRef.current.contains(e.target as Node) &&
        dotBtnRef.current  && !dotBtnRef.current.contains(e.target as Node)
      ) setPaletteOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [paletteOpen]);

  const teaserText = row.title
    ? `"${row.title.length > 32 ? `${row.title.slice(0, 32)}…` : row.title}"`
    : "Chapter label & captions";

  return (
    <div style={{ border: "1px solid #e5e5e5", borderRadius: "10px", background: "#fafafa", overflow: "hidden" }}>

      {/* Header */}
      <div style={{ height: "44px", display: "flex", alignItems: "center", gap: "8px", padding: "0 16px", borderBottom: "1px solid #f5f5f5", background: "#fafafa", flexWrap: "nowrap" }}>
        <span style={{ fontSize: "0.7rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#525252", whiteSpace: "nowrap", flexShrink: 0, fontWeight: 500 }}>
          Row {rowIndex + 1}
        </span>
        <span style={{ color: "#d4d4d4", flexShrink: 0 }}>·</span>

        <select value={readRowLayout(row)} onChange={(e) => onChangeLayoutMode(e.target.value as StoryboardRowLayoutMode)} style={selectStyle} aria-label="Row layout mode">
          <option value="bands">Band</option>
          <option value="justified">Justified</option>
        </select>

        <select value={row.pattern} onChange={(e) => onChangePattern(e.target.value)} style={{ ...selectStyle, flex: "1 1 0", minWidth: 0, maxWidth: "16rem" }} aria-label="Row pattern">
          {ROW_PATTERNS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>

        {isJustifiedRow(row) && (
          <label style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.7rem", color: "#737373", whiteSpace: "nowrap", flexShrink: 0 }}>
            Max
            <input
              type="number" min={200} max={560}
              placeholder={String(storyBandMaxPx)}
              value={typeof row.rowBandMaxPx === "number" ? row.rowBandMaxPx : ""}
              onChange={(e) => onChangeJustifiedBandMax(e.target.value)}
              style={{ width: "3rem", background: "#fafafa", border: "1px solid #e5e5e5", borderRadius: "5px", color: "#171717", fontSize: "0.75rem", padding: "3px 5px", outline: "none", textAlign: "right" }}
            />
            px
          </label>
        )}

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
          {/* BG dot */}
          <div style={{ position: "relative" }}>
            <button
              ref={dotBtnRef} type="button"
              onClick={() => setPaletteOpen((o) => !o)}
              aria-label={row.bg ? `Row background: ${row.bg}` : "Set row background"}
              style={{
                width: "16px", height: "16px", borderRadius: "50%",
                background: row.bg ?? "transparent",
                border: row.bg ? "2px solid #737373" : "1.5px dashed #a3a3a3",
                cursor: "pointer", flexShrink: 0, transition: "transform 0.15s",
              }}
            />
            {paletteOpen && (
              <div
                ref={paletteRef}
                style={{
                  position: "absolute", top: "calc(100% + 10px)", right: 0, zIndex: 60,
                  background: "#ffffff", border: "1px solid #d4d4d4", borderRadius: "12px",
                  padding: "12px", boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
                  display: "grid", gridTemplateColumns: "repeat(4, 20px)", gap: "8px",
                }}
              >
                <button type="button" onClick={() => { onSetRowBg(undefined); setPaletteOpen(false); }} aria-label="No background"
                  style={{ width: "20px", height: "20px", borderRadius: "50%", background: "transparent", border: !row.bg ? "2px solid #171717" : "1.5px dashed #a3a3a3", cursor: "pointer" }} />
                {BG_PALETTE.map((entry) => (
                  <button key={entry.id} type="button" onClick={() => { onSetRowBg(entry.value); setPaletteOpen(false); }} title={entry.label}
                    style={{ width: "20px", height: "20px", borderRadius: "50%", background: entry.value, border: row.bg === entry.value ? "2px solid #171717" : "1px solid #e5e5e5", cursor: "pointer" }} />
                ))}
              </div>
            )}
          </div>

          <button type="button" onClick={onRemoveRow} aria-label={`Remove row ${rowIndex + 1}`}
            style={{ fontSize: "1.1rem", lineHeight: 1, color: "#a3a3a3", background: "none", border: "none", cursor: "pointer", padding: "0 2px", transition: "color 0.15s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#dc4444"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#a3a3a3"; }}
          >×</button>
        </div>
      </div>

      {/* Cell layout */}
      <div style={{ padding: "20px 16px", background: row.bg ?? "transparent" }}>
        {isJustifiedRow(row) ? (
          <StoryboardJustifiedBand
            cellIndices={cellDefs.map((_, i) => startIdx + i)}
            cellDefs={cellDefs}
            cells={cells}
            assetLookup={assetLookup}
            bandMaxPx={resolvedBandMaxPx}
            previewTitleCol={previewTitleCol}
            previewDescCol={previewDescCol}
            mediaBg={mediaBg}
            onTitleChange={onCellTitleChange}
            onDescriptionChange={onCellDescriptionChange}
            onCellClick={onCellClick}
            suppressCellCopy={suppressCellCopy}
          />
        ) : (
          <div style={{ display: "flex", flexWrap: "nowrap", gap: "16px", width: "100%", alignItems: "flex-start" }}>
            {cellDefs.map((cellDef, cellPos) => {
              const globalIdx  = startIdx + cellPos;
              const state      = cells.get(globalIdx);
              const assetId    = state?.asset_id ?? null;
              const asset      = assetId !== null ? assetLookup.get(assetId) : null;
              const patternDef = PATTERN_MAP[row.pattern];
              const equalW     = Boolean(patternDef?.equalColumnWidth);
              return (
                <StoryboardEditorCell
                  key={globalIdx}
                  cellIndex={globalIdx} cellDef={cellDef}
                  assetId={assetId} asset={asset ?? null}
                  title={state?.title ?? ""} description={state?.description ?? ""}
                  titleColor={previewTitleCol} descriptionColor={previewDescCol}
                  mediaBackground={mediaBg}
                  equalColumn={equalW} bandRow={cellDefs.length > 1}
                  onTitleChange={(val) => onCellTitleChange(globalIdx, val)}
                  onDescriptionChange={(val) => onCellDescriptionChange(globalIdx, val)}
                  onClick={() => onCellClick(globalIdx, assetId)}
                  suppressCellCopy={suppressCellCopy}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Disclosure footer */}
      <button type="button" onClick={onToggleExpanded}
        style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "0 16px", height: "40px", background: isExpanded ? "#fafafa" : "transparent", cursor: "pointer", border: "none", borderTop: "1px solid #f5f5f5", transition: "background 0.15s" }}
        aria-expanded={isExpanded}
      >
        <span style={{ fontSize: "0.6875rem", color: "#737373", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {teaserText}
        </span>
        <span style={{ fontSize: "0.6875rem", color: "#a3a3a3", flexShrink: 0, transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 0.15s" }}>›</span>
      </button>

      {/* Metadata panel */}
      {isExpanded && (
        <div style={{ padding: "16px", borderTop: "1px solid #f5f5f5", display: "flex", flexDirection: "column", gap: "12px", background: "#ffffff" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.7rem", fontWeight: 500, color: "#737373", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Chapter title</label>
            <input
              type="text" value={row.title ?? ""} maxLength={300}
              placeholder="e.g. Look One"
              onChange={(e) => onChangeRowTitle(e.target.value)}
              style={{ display: "block", width: "100%", background: "#fafafa", border: "1px solid #e5e5e5", borderRadius: "6px", padding: "7px 10px", fontSize: "0.8125rem", color: "#171717", outline: "none" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.7rem", fontWeight: 500, color: "#737373", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Row description</label>
            <textarea
              value={row.description ?? ""} maxLength={2000} rows={3}
              placeholder="Optional row-level description…"
              onChange={(e) => onChangeRowDescription(e.target.value)}
              style={{ display: "block", width: "100%", background: "#fafafa", border: "1px solid #e5e5e5", borderRadius: "6px", padding: "7px 10px", fontSize: "0.8125rem", color: "#171717", outline: "none", resize: "vertical" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.7rem", fontWeight: 500, color: "#737373", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Caption mode</label>
            <div style={{ display: "flex", gap: "8px" }}>
              {(["cells", "row"] as const).map((mode) => (
                <button key={mode} type="button" onClick={() => onChangeRowCaptionMode(mode)}
                  style={{
                    padding: "5px 12px", borderRadius: "999px", border: "1px solid",
                    fontSize: "0.75rem", cursor: "pointer", transition: "all 0.15s",
                    borderColor: captionMode === mode ? "#171717" : "#e5e5e5",
                    background:  captionMode === mode ? "#171717" : "#fafafa",
                    color:       captionMode === mode ? "#ffffff" : "#525252",
                  }}
                >
                  {mode === "cells" ? "Per-image" : "Row caption"}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
