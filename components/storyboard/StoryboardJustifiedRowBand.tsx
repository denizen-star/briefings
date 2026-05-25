"use client";
import { useState, useRef, useLayoutEffect } from "react";
import StoryboardCell from "@/components/storyboard/StoryboardCell";
import {
  packIntoJustifiedRows,
  justifiedTargetMediaHeightPx,
  justifiedMaxMediaHeightForPack,
  type JustifiedPackItem,
  type JustifiedRowResult,
} from "@/lib/storyboard-justified-rows";
import { SB_ROW_GAP } from "@/lib/storyboard-layouts";

export type JustifiedCellData = {
  cellIndex:   number;
  assetId:     number | null;
  filePath:    string | null;
  altText?:    string | null;
  title?:      string | null;
  description?: string | null;
};

type StoryboardJustifiedRowBandProps = {
  packItems:       JustifiedPackItem[];
  cells:           JustifiedCellData[];
  rowBandMaxPx?:   number;
  token:           string;
  projectId:       number;
  showCaptions:    boolean;
  titleColor:      string;
  commentsAllowed: boolean;
  staggerOffset?:  number;
};

const GAP_PX = parseFloat(SB_ROW_GAP);

export default function StoryboardJustifiedRowBand({
  packItems,
  cells,
  rowBandMaxPx,
  token,
  projectId,
  showCaptions,
  titleColor,
  commentsAllowed,
  staggerOffset = 0,
}: StoryboardJustifiedRowBandProps) {
  const ref    = useRef<HTMLDivElement>(null);
  const [packs, setPacks] = useState<JustifiedRowResult[]>([]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    function repack() {
      const w = el!.getBoundingClientRect().width;
      if (w <= 0) return;
      const target = justifiedTargetMediaHeightPx(rowBandMaxPx);
      const maxH   = justifiedMaxMediaHeightForPack(rowBandMaxPx);
      setPacks(packIntoJustifiedRows(packItems, w, GAP_PX, target, maxH));
    }

    repack();
    const ro = new ResizeObserver(repack);
    ro.observe(el);
    return () => ro.disconnect();
  }, [packItems, rowBandMaxPx]);

  const cellMap = new Map(cells.map((c) => [c.cellIndex, c]));

  return (
    <div ref={ref}>
      {packs.map((row, rowIdx) => {
        return (
          <div
            key={rowIdx}
            style={{
              display:      "flex",
              gap:          SB_ROW_GAP,
              height:       `${row.rowMediaHeight}px`,
              marginBottom: rowIdx < packs.length - 1 ? SB_ROW_GAP : 0,
            }}
          >
            {row.cellIndices.map((cellIndex, i) => {
              const cell    = cellMap.get(cellIndex);
              const widthPx = row.widthsPx[i] ?? 0;
              const si      = staggerOffset + i;
              return (
                <StoryboardCell
                  key={cellIndex}
                  cellIndex={cellIndex}
                  staggerIndex={si}
                  projectId={projectId}
                  token={token}
                  assetId={cell?.assetId ?? null}
                  filePath={cell?.filePath ?? null}
                  altText={cell?.altText}
                  title={cell?.title}
                  description={cell?.description}
                  showCaption={showCaptions}
                  titleColor={titleColor}
                  commentsAllowed={commentsAllowed}
                  flexWeight={widthPx / Math.max(row.rowMediaHeight, 1)}
                  heightCss={`${row.rowMediaHeight}px`}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
