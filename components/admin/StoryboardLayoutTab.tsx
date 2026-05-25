"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  ROW_PATTERNS,
  PATTERN_MAP,
  getRowStartIndex,
  getRowCells,
  newRowId,
  clampRowBandMaxPx,
  readRowBandMaxPxFromConfig,
  DEFAULT_ROW_BAND_MAX_PX,
  type LayoutConfig,
  type LayoutRow,
  type StoryboardRowLayoutMode,
} from "@/lib/storyboard-layouts";
import { BG_PALETTE, resolveTheme, type StoryboardTheme, type VaultTemplate } from "@/lib/storyboard-theme";
import StoryboardRowCard         from "@/components/storyboard/StoryboardRowCard";
import StoryboardAssetPanel      from "@/components/storyboard/StoryboardAssetPanel";
import StoryboardCellAssignModal from "@/components/storyboard/StoryboardCellAssignModal";
import TemplateSelector          from "@/components/admin/TemplateSelector";
import type { AssetRow, CellState } from "@/components/storyboard/storyboard-editor-types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function parseLayoutConfig(raw: unknown): { rows: LayoutRow[]; rowBandMaxPx: number } {
  const empty = { rows: [] as LayoutRow[], rowBandMaxPx: DEFAULT_ROW_BAND_MAX_PX };
  if (raw == null || raw === "") return empty;
  try {
    const config = typeof raw === "string" ? JSON.parse(raw) as LayoutConfig : (raw as LayoutConfig);
    const rows   = Array.isArray(config.rows) ? config.rows : [];
    const max    = readRowBandMaxPxFromConfig(config) ?? DEFAULT_ROW_BAND_MAX_PX;
    return { rows, rowBandMaxPx: max };
  } catch {
    return empty;
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type StoryboardTabProject = {
  id:            number;
  layout_config: string | null;
  theme_config:  string | null;
};

type Props = {
  project: StoryboardTabProject;
  onSaved: (updated: Partial<StoryboardTabProject>) => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function StoryboardLayoutTab({ project, onSaved }: Props) {
  const initialLayout = parseLayoutConfig(project.layout_config);

  const [rows,         setRows]         = useState<LayoutRow[]>(() => initialLayout.rows);
  const [rowBandMaxPx, setRowBandMaxPx] = useState(() => initialLayout.rowBandMaxPx);
  const [cells,        setCells]        = useState<Map<number, CellState>>(new Map());
  const [assets,       setAssets]       = useState<AssetRow[]>([]);
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [activeDragId, setActiveDragId] = useState<number | null>(null);
  const [modal,        setModal]        = useState<{ cellIndex: number; currentId: number | null } | null>(null);
  const [saveStatus,   setSaveStatus]   = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  function toggleRowExpanded(rowId: string) {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(rowId)) next.delete(rowId); else next.add(rowId);
      return next;
    });
  }

  // ── Load cells + assets ───────────────────────────────────────────────────

  useEffect(() => {
    async function loadCells() {
      try {
        const res = await fetch(`/api/admin/projects/${project.id}/cells`);
        if (!res.ok) return;
        const { cells: rows } = await res.json() as { cells: { cell_index: number; asset_id: number | null; title: string | null; description: string | null }[] };
        const map = new Map<number, CellState>();
        for (const c of rows) map.set(c.cell_index, { asset_id: c.asset_id, title: c.title, description: c.description });
        setCells(map);
      } catch { /* silent */ }
    }

    async function loadAssets() {
      try {
        const res = await fetch(`/api/admin/assets?project_id=${project.id}`);
        if (!res.ok) return;
        const { assets: rows } = await res.json() as { assets: AssetRow[] };
        setAssets(rows);
      } catch { /* silent */ }
      finally { setAssetsLoaded(true); }
    }

    void loadCells();
    void loadAssets();
  }, [project.id]);

  useEffect(() => {
    const p = parseLayoutConfig(project.layout_config);
    setRows(p.rows);
    setRowBandMaxPx(p.rowBandMaxPx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

  // ── Persistence ───────────────────────────────────────────────────────────

  const themeConfigRef = useRef(project.theme_config);
  themeConfigRef.current = project.theme_config;

  const saveTheme = useCallback(async (updatedTheme: Partial<StoryboardTheme>) => {
    const merged = { ...resolveTheme(themeConfigRef.current), ...updatedTheme };
    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ theme_config: merged }),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      onSaved({ theme_config: JSON.stringify(merged) });
    } catch { /* silent */ }
  }, [project.id, onSaved]);

  const saveLayout = useCallback(async (updatedRows: LayoutRow[], bandPx?: number) => {
    const band   = clampRowBandMaxPx(bandPx ?? rowBandMaxPx);
    const config: LayoutConfig = { rows: updatedRows, rowBandMaxPx: band };
    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ layout_config: config }),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      onSaved({ layout_config: JSON.stringify(config) });
    } catch { /* silent */ }
  }, [project.id, onSaved, rowBandMaxPx]);

  const saveCells = useCallback(async (cellMap: Map<number, CellState>) => {
    const payload = Array.from(cellMap.entries()).map(([cell_index, state]) => ({
      cell_index, asset_id: state.asset_id, title: state.title, description: state.description,
    }));
    setSaveStatus("saving");
    try {
      const res = await fetch(`/api/admin/projects/${project.id}/cells`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ cells: payload }),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 4000);
    }
  }, [project.id]);

  // ── Row management ────────────────────────────────────────────────────────

  function addRow() {
    const newRow: LayoutRow = { id: newRowId(), pattern: ROW_PATTERNS[1].id };
    const updated = [...rows, newRow];
    setRows(updated);
    void saveLayout(updated);
  }

  function removeRow(rowIndex: number) {
    const startIdx = getRowStartIndex(rows, rowIndex);
    const rowCells = getRowCells(rows[rowIndex].pattern);
    const updated  = rows.filter((_, i) => i !== rowIndex);
    const newCells = new Map<number, CellState>();
    cells.forEach((state, idx) => {
      if (idx >= startIdx && idx < startIdx + rowCells.length) return;
      const shift = idx >= startIdx + rowCells.length ? rowCells.length : 0;
      newCells.set(idx - shift, state);
    });
    setRows(updated);
    setCells(newCells);
    void saveLayout(updated);
    void saveCells(newCells);
  }

  function changePattern(rowIndex: number, patternId: string) {
    const oldCount = PATTERN_MAP[rows[rowIndex].pattern]?.cells.length ?? 0;
    const newCount = PATTERN_MAP[patternId]?.cells.length ?? 0;
    const startIdx = getRowStartIndex(rows, rowIndex);
    const updated  = rows.map((r, i) => i === rowIndex ? { ...r, pattern: patternId } : r);
    const newCells = new Map<number, CellState>();
    cells.forEach((state, idx) => {
      if (idx >= startIdx && idx < startIdx + oldCount) {
        if (idx - startIdx < newCount) newCells.set(idx, state);
      } else if (idx >= startIdx + oldCount) {
        newCells.set(idx - (oldCount - newCount), state);
      } else {
        newCells.set(idx, state);
      }
    });
    setRows(updated); setCells(newCells);
    void saveLayout(updated); void saveCells(newCells);
  }

  function changeRowBg(rowIndex: number, bg: string | undefined) {
    const updated = rows.map((r, i) => i === rowIndex ? { ...r, bg } : r);
    setRows(updated); void saveLayout(updated);
  }

  function changeRowTitle(rowIndex: number, value: string) {
    const updated = rows.map((r, i) => {
      if (i !== rowIndex) return r;
      const next: LayoutRow = { ...r };
      if (value.trim()) next.title = value; else delete next.title;
      return next;
    });
    setRows(updated); void saveLayout(updated);
  }

  function changeRowDescription(rowIndex: number, value: string) {
    const updated = rows.map((r, i) => {
      if (i !== rowIndex) return r;
      const next: LayoutRow = { ...r };
      if (value.trim()) next.description = value; else delete next.description;
      return next;
    });
    setRows(updated); void saveLayout(updated);
  }

  function changeRowCaptionMode(rowIndex: number, mode: "row" | "cells") {
    const updated = rows.map((r, i) => i === rowIndex ? { ...r, caption_mode: mode } : r);
    setRows(updated); void saveLayout(updated);
  }

  function changeRowLayoutMode(rowIndex: number, mode: StoryboardRowLayoutMode) {
    const updated = rows.map((r, i) => {
      if (i !== rowIndex) return r;
      const next: LayoutRow = { ...r };
      if (mode === "bands") { delete next.rowLayout; delete next.rowBandMaxPx; }
      else next.rowLayout = "justified";
      return next;
    });
    setRows(updated); void saveLayout(updated);
  }

  function changeRowJustifiedBandMax(rowIndex: number, raw: string) {
    const updated = rows.map((r, i) => {
      if (i !== rowIndex) return r;
      const next: LayoutRow = { ...r };
      const v = raw.trim();
      if (!v) delete next.rowBandMaxPx;
      else { const n = Number(v); if (Number.isFinite(n)) next.rowBandMaxPx = clampRowBandMaxPx(n); }
      return next;
    });
    setRows(updated); void saveLayout(updated);
  }

  function cycleRowBg(rowIndex: number) {
    const current = rows[rowIndex].bg;
    const idx     = current ? BG_PALETTE.findIndex((e) => e.value === current) : -1;
    const next    = idx < BG_PALETTE.length - 1 ? BG_PALETTE[idx + 1].value : undefined;
    changeRowBg(rowIndex, next);
  }

  // ── Cell assignment ───────────────────────────────────────────────────────

  function assignCell(cellIndex: number, assetId: number | null) {
    const existing = cells.get(cellIndex) ?? { asset_id: null, title: null, description: null };
    const updated  = new Map(cells).set(cellIndex, { ...existing, asset_id: assetId });
    setCells(updated);
    void saveCells(updated);
  }

  const textSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function scheduleCellTextSave(updated: Map<number, CellState>) {
    if (textSaveTimer.current) clearTimeout(textSaveTimer.current);
    textSaveTimer.current = setTimeout(() => void saveCells(updated), 800);
  }

  function handleCellTitleChange(cellIndex: number, value: string) {
    const existing = cells.get(cellIndex) ?? { asset_id: null, title: null, description: null };
    const updated  = new Map(cells).set(cellIndex, { ...existing, title: value || null });
    setCells(updated);
    scheduleCellTextSave(updated);
  }

  function handleCellDescriptionChange(cellIndex: number, value: string) {
    const existing = cells.get(cellIndex) ?? { asset_id: null, title: null, description: null };
    const updated  = new Map(cells).set(cellIndex, { ...existing, description: value || null });
    setCells(updated);
    scheduleCellTextSave(updated);
  }

  // ── DnD ───────────────────────────────────────────────────────────────────

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  function handleDragStart(e: DragStartEvent) {
    if (typeof e.active.id === "number") setActiveDragId(e.active.id);
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveDragId(null);
    if (!e.over) return;
    const assetId   = typeof e.active.id === "number" ? e.active.id   : null;
    const cellIndex = typeof e.over.id    === "number" ? e.over.id     : null;
    if (assetId !== null && cellIndex !== null) assignCell(cellIndex, assetId);
  }

  // ── Derived ───────────────────────────────────────────────────────────────

  const assetLookup = useMemo(() => new Map(assets.map((a) => [a.id, a])), [assets]);
  const theme       = resolveTheme(project.theme_config);

  let totalCells = 0;
  const rowMeta  = rows.map((row, rowIndex) => {
    const startIdx = totalCells;
    const cellDefs = getRowCells(row.pattern);
    totalCells += cellDefs.length;
    return { row, rowIndex, startIdx, cellDefs };
  });

  const activeAsset = activeDragId !== null ? assetLookup.get(activeDragId) : null;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>

        {/* Toolbar */}
        <div style={{
          flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: "24px", borderBottom: "1px solid #f5f5f5", padding: "0 20px",
          height: "48px", background: "#ffffff",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 0, background: "#fafafa", border: "1px solid #e5e5e5", borderRadius: "6px", overflow: "hidden" }}>
            <span style={{ fontSize: "0.65rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "#737373", whiteSpace: "nowrap", padding: "0 10px", borderRight: "1px solid #e5e5e5", height: "28px", display: "flex", alignItems: "center" }}>
              Template
            </span>
            <div style={{ padding: "0 4px 0 2px" }}>
              <TemplateSelector value={theme.template} onChange={(t: VaultTemplate) => saveTheme({ template: t })} />
            </div>
          </div>

          <div style={{ flexShrink: 0, fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            {saveStatus === "saving" && <span style={{ color: "#737373" }}>Saving…</span>}
            {saveStatus === "saved"  && <span style={{ color: "#16a34a" }}>Saved</span>}
            {saveStatus === "error"  && <span style={{ color: "#dc2626" }}>Save failed</span>}
          </div>
        </div>

        {/* Body: canvas + asset panel */}
        <div style={{ display: "flex", flexDirection: "row", flex: 1, minHeight: 0 }}>

          {/* Canvas */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", background: "#fafafa" }}>
            {rows.length === 0 ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "200px", opacity: 0.7 }}>
                <p style={{ fontSize: "0.875rem", color: "#737373" }}>Add a row to start building.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {rowMeta.map(({ row, rowIndex, startIdx, cellDefs }) => (
                  <StoryboardRowCard
                    key={row.id}
                    row={row} rowIndex={rowIndex} startIdx={startIdx} cellDefs={cellDefs}
                    cells={cells} assetLookup={assetLookup}
                    storyBandMaxPx={rowBandMaxPx}
                    previewTitleCol={theme.title_color}
                    previewDescCol={theme.caption_color}
                    pageBg={theme.page_bg}
                    isExpanded={expandedRows.has(row.id)}
                    onToggleExpanded={() => toggleRowExpanded(row.id)}
                    onChangePattern={(p) => changePattern(rowIndex, p)}
                    onChangeLayoutMode={(m) => changeRowLayoutMode(rowIndex, m)}
                    onChangeJustifiedBandMax={(r) => changeRowJustifiedBandMax(rowIndex, r)}
                    onCycleRowBg={() => cycleRowBg(rowIndex)}
                    onSetRowBg={(bg) => changeRowBg(rowIndex, bg)}
                    onChangeRowTitle={(v) => changeRowTitle(rowIndex, v)}
                    onChangeRowDescription={(v) => changeRowDescription(rowIndex, v)}
                    onChangeRowCaptionMode={(m) => changeRowCaptionMode(rowIndex, m)}
                    onRemoveRow={() => removeRow(rowIndex)}
                    onCellTitleChange={handleCellTitleChange}
                    onCellDescriptionChange={handleCellDescriptionChange}
                    onCellClick={(idx, assetId) => setModal({ cellIndex: idx, currentId: assetId })}
                  />
                ))}
              </div>
            )}

            {/* Add row */}
            <div style={{ paddingTop: "24px", paddingBottom: "8px" }}>
              <button
                type="button" onClick={addRow}
                style={{
                  fontSize: "0.75rem", letterSpacing: "0.15em", textTransform: "uppercase",
                  color: "#404040", background: "#ffffff", border: "1px solid #d4d4d4",
                  borderRadius: "999px", cursor: "pointer", opacity: 0.85,
                  padding: "6px 16px", transition: "opacity 0.15s, border-color 0.15s",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; (e.currentTarget as HTMLButtonElement).style.borderColor = "#171717"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.85"; (e.currentTarget as HTMLButtonElement).style.borderColor = "#d4d4d4"; }}
              >
                + Add row
              </button>
            </div>
          </div>

          {/* Asset panel */}
          <StoryboardAssetPanel
            assets={assets}
            assetsLoaded={assetsLoaded}
            projectId={project.id}
            onUploaded={(asset) => setAssets((prev) => [...prev, asset])}
          />
        </div>
      </div>

      {/* Drag overlay */}
      <DragOverlay>
        {activeAsset && (
          <div style={{ width: "60px", height: "60px", borderRadius: "4px", overflow: "hidden", opacity: 0.85 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/asset/${activeAsset.id}/thumb`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}
      </DragOverlay>

      {/* Cell assign modal */}
      {modal && (
        <StoryboardCellAssignModal
          cellIndex={modal.cellIndex}
          currentId={modal.currentId}
          projectId={project.id}
          onAssign={assignCell}
          onClose={() => setModal(null)}
        />
      )}
    </DndContext>
  );
}
