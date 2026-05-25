"use client";

import { type CSSProperties } from "react";
import { useDroppable }       from "@dnd-kit/core";
import {
  SB_MEDIA_RADIUS,
  flexWeightFromCellAspect,
  flexWeightForBandCell,
  storyboardMediaClipStyle,
  type CellDef,
} from "@/lib/storyboard-layouts";
import type { AssetRow } from "@/components/storyboard/storyboard-editor-types";

const CHROME_REM = "0.625rem";

export type EditorCellProps = {
  cellIndex:           number;
  cellDef:             CellDef;
  assetId:             number | null;
  asset:               AssetRow | null;
  title:               string;
  description:         string;
  titleColor:          string;
  descriptionColor:    string;
  mediaBackground:     string;
  equalColumn:         boolean;
  bandRow:             boolean;
  justifiedMedia?:     { flexWeight: number; heightPx: number } | null;
  onTitleChange:       (val: string) => void;
  onDescriptionChange: (val: string) => void;
  onClick:             () => void;
  suppressCellCopy?:   boolean;
};

export default function StoryboardEditorCell({
  cellIndex,
  cellDef,
  assetId,
  asset,
  title,
  description,
  titleColor,
  descriptionColor,
  mediaBackground,
  equalColumn,
  bandRow,
  justifiedMedia,
  onTitleChange,
  onDescriptionChange,
  onClick,
  suppressCellCopy = false,
}: EditorCellProps) {
  const { setNodeRef, isOver } = useDroppable({ id: cellIndex });
  const { aspectW, aspectH }  = cellDef;

  const cellWeight = flexWeightFromCellAspect(aspectW, aspectH);
  const bandWeight = bandRow && !equalColumn ? flexWeightForBandCell(asset, aspectW, aspectH) : cellWeight;
  const flexGrow   = bandRow && equalColumn ? 1 : bandRow ? bandWeight : cellWeight;
  const maxHVar    = "var(--sb-media-max-h, min(45dvh, 90vw))";
  const radius     = SB_MEDIA_RADIUS;
  const overRing   = isOver ? "inset 0 0 0 2px var(--color-accent)" : "none";

  const outerStyle: CSSProperties = justifiedMedia
    ? { flex: `${justifiedMedia.flexWeight} 1 0`, minWidth: 0, display: "flex", flexDirection: "column", gap: "8px" }
    : bandRow
    ? { flex: equalColumn ? "1 1 0%" : `${flexGrow} ${flexGrow} 0`, display: "flex", flexDirection: "column", gap: "8px" }
    : { flex: `${flexGrow} ${flexGrow} 0`, minWidth: 0, display: "flex", flexDirection: "column", gap: "8px" };

  const mediaStyle: CSSProperties = justifiedMedia
    ? { width: "100%", height: `${justifiedMedia.heightPx}px`, flexShrink: 0, position: "relative", borderRadius: radius, overflow: "hidden", background: mediaBackground, cursor: "pointer", boxShadow: overRing, transition: "box-shadow 0.15s" }
    : bandRow
    ? { flex: equalColumn ? "1 1 0%" : `${flexGrow} ${flexGrow} 0`, height: "var(--sb-row-h, clamp(160px, 28dvh, 400px))", position: "relative", borderRadius: radius, overflow: "hidden", background: mediaBackground, cursor: "pointer", boxShadow: overRing, transition: "box-shadow 0.15s" }
    : { width: `min(100%, calc(${maxHVar} * ${aspectW} / ${aspectH}))`, maxWidth: "100%", maxHeight: maxHVar, aspectRatio: `${aspectW} / ${aspectH}`, marginLeft: "auto", marginRight: "auto", position: "relative", borderRadius: radius, overflow: "hidden", background: mediaBackground, cursor: "pointer", boxShadow: overRing, transition: "box-shadow 0.15s" };

  return (
    <div style={outerStyle}>
      <div ref={setNodeRef} onClick={onClick} style={mediaStyle}>
        <div style={storyboardMediaClipStyle(radius)}>
          {assetId !== null && asset ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/asset/${assetId}/thumb`}
                alt={asset.alt_text ?? ""}
                style={{ width: "100%", height: "100%", objectFit: justifiedMedia ? "contain" : "cover", display: "block", borderRadius: radius }}
                loading="lazy"
              />
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onClick(); }}
                style={{
                  position: "absolute", bottom: 4, right: 4,
                  background: "rgba(0,0,0,0.55)", color: "rgba(255,255,255,0.9)",
                  fontSize: CHROME_REM, padding: "2px 6px", borderRadius: "3px",
                  border: "none", cursor: "pointer", letterSpacing: "0.08em",
                }}
              >
                Change
              </button>
            </>
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "4px" }}>
              <span style={{ fontSize: "20px", color: "#d4d4d4" }}>+</span>
              <span style={{ fontSize: CHROME_REM, letterSpacing: "0.12em", textTransform: "uppercase", color: "#a3a3a3" }}>
                {isOver ? "Drop" : "Click or drag"}
              </span>
            </div>
          )}
        </div>
      </div>

      {assetId !== null && !suppressCellCopy && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingInline: "2px" }}>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder="Short title"
            maxLength={500}
            style={{
              width: "100%", background: "transparent", borderBottom: "1px solid #e5e5e5",
              padding: "4px 0", fontSize: "0.8125rem", outline: "none",
              color: titleColor, letterSpacing: "0.04em", fontWeight: 600,
            }}
          />
          <textarea
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder="Description"
            maxLength={2000}
            rows={2}
            style={{
              width: "100%", background: "transparent",
              border: "1px dashed #e5e5e5", borderRadius: "4px",
              padding: "6px 8px", fontSize: "0.8125rem", outline: "none",
              color: descriptionColor, lineHeight: 1.5, resize: "vertical",
            }}
          />
        </div>
      )}
    </div>
  );
}
