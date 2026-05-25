import VaultHeader from "@/components/storyboard/VaultHeader";
import VaultStoryboardRowChrome from "@/components/storyboard/VaultStoryboardRowChrome";
import StoryboardCell from "@/components/storyboard/StoryboardCell";
import StoryboardJustifiedRowBand, {
  type JustifiedCellData,
} from "@/components/storyboard/StoryboardJustifiedRowBand";
import {
  getRowCells,
  getRowStartIndex,
  isJustifiedRow,
  effectiveJustifiedBandMaxPx,
  SB_ROW_GAP,
  type LayoutRow,
  type LayoutConfig,
} from "@/lib/storyboard-layouts";
import type { ProjectCell, CellAssetMeta } from "@/lib/projects";
import {
  buildJustifiedPackItems,
} from "@/lib/storyboard-justified-rows";
import { resolveTheme, type StoryboardTheme } from "@/lib/storyboard-theme";
import { isVideo } from "@/lib/design";
import type { ProjectForVault } from "@/lib/projects";

type StoryboardLayoutProps = {
  project:         ProjectForVault;
  rows:            LayoutRow[];
  cells:           ProjectCell[];
  assets:          CellAssetMeta[];
  theme:           StoryboardTheme;
  token:           string;
  commentsAllowed: boolean;
};

export default function StoryboardLayout({
  project,
  rows,
  cells,
  assets,
  theme,
  token,
  commentsAllowed,
}: StoryboardLayoutProps) {
  const assetMap  = new Map(assets.map((a) => [a.id, a]));
  const cellMap   = new Map(cells.map((c) => [c.cell_index, c]));
  const layoutCfg: LayoutConfig = { rows };

  let globalStagger = 0;

  return (
    <div style={{ background: theme.page_bg, minHeight: "100vh" }}>
      <VaultHeader
        title={project.title}
        clientName={project.client_name}
        description={project.description}
        theme={theme}
      />

      {rows.map((row, rowIndex) => {
        const rowCells   = getRowCells(row.pattern);
        const startIndex = getRowStartIndex(rows, rowIndex);
        const cellCount  = rowCells.length;

        // Text-only row
        if (cellCount === 0) {
          return (
            <VaultStoryboardRowChrome key={row.id} row={row} theme={theme}>
              <div style={{ padding: "12px 18px 18px" }} />
            </VaultStoryboardRowChrome>
          );
        }

        const cellIndices = Array.from({ length: cellCount }, (_, i) => startIndex + i);

        // Build cell display data for this row
        const cellDataList: JustifiedCellData[] = cellIndices.map((ci) => {
          const assignment = cellMap.get(ci);
          const aid        = assignment?.asset_id ?? null;
          const asset      = aid !== null ? assetMap.get(aid) ?? null : null;
          return {
            cellIndex:   ci,
            assetId:     aid,
            filePath:    asset?.file_path ?? null,
            altText:     asset?.alt_text ?? null,
            title:       assignment?.title ?? null,
            description: assignment?.description ?? null,
          };
        });

        const rowStaggerStart = globalStagger;
        globalStagger += cellCount;

        const showCaptions = theme.show_captions ?? true;

        if (isJustifiedRow(row)) {
          // Justified layout — needs ResizeObserver, rendered client-side
          const packItems = buildJustifiedPackItems(
            cellIndices,
            rowCells,
            (ci) => {
              const a = cellMap.get(ci);
              return a
                ? { title: a.title, description: a.description, asset_id: a.asset_id }
                : undefined;
            },
            (aid) => assetMap.get(aid) ?? null,
            (path) => isVideo(path)
          );

          const maxPx = effectiveJustifiedBandMaxPx(row, layoutCfg);

          return (
            <VaultStoryboardRowChrome key={row.id} row={row} theme={theme}>
              <StoryboardJustifiedRowBand
                packItems={packItems}
                cells={cellDataList}
                rowBandMaxPx={maxPx}
                token={token}
                projectId={project.id}
                showCaptions={showCaptions}
                titleColor={theme.title_color}
                commentsAllowed={commentsAllowed}
                staggerOffset={rowStaggerStart}
              />
            </VaultStoryboardRowChrome>
          );
        }

        // Band layout — equal-height flex row
        return (
          <VaultStoryboardRowChrome key={row.id} row={row} theme={theme}>
            <div
              style={{
                display: "flex",
                gap:     SB_ROW_GAP,
              }}
            >
              {cellDataList.map((cell, i) => {
                const cellDef    = rowCells[i];
                const flexWeight = cellDef
                  ? (cellDef.aspectW / cellDef.aspectH)
                  : 1;

                return (
                  <StoryboardCell
                    key={cell.cellIndex}
                    cellIndex={cell.cellIndex}
                    staggerIndex={rowStaggerStart + i}
                    projectId={project.id}
                    token={token}
                    assetId={cell.assetId}
                    filePath={cell.filePath}
                    altText={cell.altText}
                    title={cell.title}
                    description={cell.description}
                    showCaption={showCaptions}
                    titleColor={theme.title_color}
                    commentsAllowed={commentsAllowed}
                    flexWeight={flexWeight}
                  />
                );
              })}
            </div>
          </VaultStoryboardRowChrome>
        );
      })}
    </div>
  );
}
