"use client";

import { useRef, useState, useLayoutEffect, useMemo } from "react";
import {
  buildJustifiedPackItems,
  packIntoJustifiedRows,
  justifiedTargetMediaHeightPx,
  justifiedMaxMediaHeightForPack,
  justifiedFlexGrowWeight,
} from "@/lib/storyboard-justified-rows";
import { isVideo }          from "@/lib/design";
import { type CellDef }     from "@/lib/storyboard-layouts";
import StoryboardEditorCell from "@/components/storyboard/StoryboardEditorCell";
import type { AssetRow, CellState } from "@/components/storyboard/storyboard-editor-types";

const JUSTIFIED_GAP_H = 20;
const JUSTIFIED_GAP_V = 16;

type Props = {
  cellIndices:         number[];
  cellDefs:            CellDef[];
  cells:               Map<number, CellState>;
  assetLookup:         Map<number, AssetRow>;
  bandMaxPx:           number | undefined;
  previewTitleCol:     string;
  previewDescCol:      string;
  mediaBg:             string;
  onTitleChange:       (cellIndex: number, val: string) => void;
  onDescriptionChange: (cellIndex: number, val: string) => void;
  onCellClick:         (cellIndex: number, assetId: number | null) => void;
  suppressCellCopy?:   boolean;
};

export default function StoryboardJustifiedBand({
  cellIndices,
  cellDefs,
  cells,
  assetLookup,
  bandMaxPx,
  previewTitleCol,
  previewDescCol,
  mediaBg,
  onTitleChange,
  onDescriptionChange,
  onCellClick,
  suppressCellCopy,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      setWidth(entries[0]?.contentRect.width ?? 0);
    });
    ro.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, []);

  const targetH   = justifiedTargetMediaHeightPx(bandMaxPx);
  const packItems = useMemo(
    () =>
      buildJustifiedPackItems(
        cellIndices, cellDefs,
        (idx) => {
          const c = cells.get(idx);
          if (!c) return undefined;
          return { title: c.title, description: c.description, asset_id: c.asset_id };
        },
        (id) => assetLookup.get(id) ?? null,
        (path) => isVideo(path)
      ),
    [cellIndices, cellDefs, cells, assetLookup]
  );

  const justifiedRows = useMemo(
    () =>
      width > 0
        ? packIntoJustifiedRows(packItems, width, JUSTIFIED_GAP_H, targetH, justifiedMaxMediaHeightForPack(bandMaxPx))
        : [],
    [packItems, width, targetH, bandMaxPx]
  );

  return (
    <div ref={ref} style={{ width: "100%" }}>
      {width <= 0 ? (
        <div style={{ minHeight: "100px" }} aria-hidden />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: JUSTIFIED_GAP_V }}>
          {justifiedRows.map((row, ri) => (
            <div key={ri} style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", gap: JUSTIFIED_GAP_H }}>
              {row.cellIndices.map((globalIdx, ii) => {
                const pos     = cellIndices.indexOf(globalIdx);
                const cellDef = pos >= 0 ? cellDefs[pos]! : cellDefs[0]!;
                const state   = cells.get(globalIdx);
                const assetId = state?.asset_id ?? null;
                const asset   = assetId !== null ? assetLookup.get(assetId) : null;
                const flexW   = justifiedFlexGrowWeight(row.widthsPx[ii] ?? 0, row.rowMediaHeight);
                return (
                  <StoryboardEditorCell
                    key={globalIdx}
                    cellIndex={globalIdx}
                    cellDef={cellDef}
                    assetId={assetId}
                    asset={asset ?? null}
                    title={state?.title ?? ""}
                    description={state?.description ?? ""}
                    titleColor={previewTitleCol}
                    descriptionColor={previewDescCol}
                    mediaBackground={mediaBg}
                    equalColumn={false}
                    bandRow={false}
                    justifiedMedia={{ flexWeight: flexW, heightPx: row.rowMediaHeight }}
                    onTitleChange={(val) => onTitleChange(globalIdx, val)}
                    onDescriptionChange={(val) => onDescriptionChange(globalIdx, val)}
                    onClick={() => onCellClick(globalIdx, assetId)}
                    suppressCellCopy={suppressCellCopy}
                  />
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
