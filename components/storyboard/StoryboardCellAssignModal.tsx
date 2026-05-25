"use client";

import { useState, useEffect, useRef } from "react";
import type { AssetRow } from "@/components/storyboard/storyboard-editor-types";

type Props = {
  cellIndex:  number;
  currentId:  number | null;
  projectId:  number;
  onAssign:   (cellIndex: number, assetId: number | null) => void;
  onClose:    () => void;
};

export default function StoryboardCellAssignModal({
  cellIndex, currentId, projectId, onAssign, onClose,
}: Props) {
  const [assets,    setAssets]    = useState<AssetRow[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/admin/assets?project_id=${projectId}`);
        if (!res.ok) throw new Error("Failed to load assets");
        const { assets: rows } = await res.json() as { assets: AssetRow[] };
        setAssets(rows);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [projectId]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const newAssets: AssetRow[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("project_id", String(projectId));
        fd.append("file", file);
        const res = await fetch("/api/admin/upload-asset", { method: "POST", body: fd });
        if (!res.ok) {
          const j = await res.json().catch(() => ({})) as { error?: string };
          throw new Error(j.error ?? "Upload failed");
        }
        const { asset } = await res.json() as { asset: AssetRow };
        newAssets.push(asset);
      }
      setAssets((prev) => [...prev, ...newAssets]);
      if (newAssets.length === 1) {
        onAssign(cellIndex, newAssets[0].id);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", background: "rgba(0,0,0,0.5)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ width: "100%", maxWidth: "640px", maxHeight: "82vh", display: "flex", flexDirection: "column", background: "#ffffff", borderRadius: "12px", overflow: "hidden", boxShadow: "0 24px 64px rgba(0,0,0,0.2)" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid #f5f5f5", flexShrink: 0 }}>
          <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "#171717" }}>
            Cell {cellIndex + 1} — assign photo
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            {currentId !== null && (
              <button onClick={() => { onAssign(cellIndex, null); onClose(); }}
                style={{ fontSize: "0.8125rem", color: "#dc2626", background: "none", border: "none", cursor: "pointer" }}>
                Clear
              </button>
            )}
            <button onClick={onClose}
              style={{ fontSize: "0.8125rem", color: "#737373", background: "none", border: "none", cursor: "pointer" }}>
              Cancel
            </button>
          </div>
        </div>

        {/* Upload bar */}
        <div style={{ padding: "12px 20px", borderBottom: "1px solid #f5f5f5", flexShrink: 0 }}>
          <input ref={fileRef} type="file" accept="image/*" multiple id="asset-upload" onChange={handleUpload} style={{ display: "none" }} />
          <label htmlFor="asset-upload"
            style={{
              display: "inline-flex", alignItems: "center", gap: "6px", padding: "7px 14px",
              borderRadius: "6px", border: "1px solid #e5e5e5", background: "#fafafa",
              fontSize: "0.8125rem", fontWeight: 500, color: "#525252",
              cursor: uploading ? "not-allowed" : "pointer", opacity: uploading ? 0.6 : 1,
            }}
          >
            {uploading ? "Uploading…" : "+ Upload photos"}
          </label>
          {error && <p style={{ fontSize: "0.75rem", color: "#dc2626", marginTop: "6px" }}>{error}</p>}
        </div>

        {/* Asset grid */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
          {loading && <p style={{ fontSize: "0.8125rem", color: "#a3a3a3", textAlign: "center", paddingTop: "32px" }}>Loading…</p>}

          {!loading && assets.length === 0 && (
            <p style={{ fontSize: "0.8125rem", color: "#a3a3a3", textAlign: "center", paddingTop: "32px" }}>
              No photos yet. Upload one above.
            </p>
          )}

          {!loading && assets.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
              {assets.map((asset) => {
                const selected = asset.id === currentId;
                return (
                  <button key={asset.id} type="button"
                    onClick={() => { onAssign(cellIndex, asset.id); onClose(); }}
                    style={{
                      position: "relative", aspectRatio: "1", overflow: "hidden",
                      borderRadius: "8px", border: "none", cursor: "pointer", padding: 0,
                      outline: selected ? "3px solid var(--color-accent)" : "none",
                      outlineOffset: "2px",
                    }}
                    title={asset.caption ?? asset.alt_text ?? `Asset ${asset.id}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/asset/${asset.id}/thumb`} alt={asset.alt_text ?? ""} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} loading="lazy" />
                    {selected && (
                      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <span style={{ fontSize: "1.25rem", color: "#ffffff" }}>✓</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
