"use client";

import StoryboardDraggableAsset from "@/components/storyboard/StoryboardDraggableAsset";
import type { AssetRow }         from "@/components/storyboard/storyboard-editor-types";

type Props = {
  assets:       AssetRow[];
  assetsLoaded: boolean;
  projectId:    number;
  onUploaded:   (asset: AssetRow) => void;
};

export default function StoryboardAssetPanel({ assets, assetsLoaded, projectId, onUploaded }: Props) {
  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("project_id", String(projectId));
      fd.append("file", file);
      try {
        const res = await fetch("/api/admin/upload-asset", { method: "POST", body: fd });
        if (!res.ok) continue;
        const { asset } = await res.json() as { asset: AssetRow };
        onUploaded(asset);
      } catch { /* silent */ }
    }
    e.target.value = "";
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", flexShrink: 0, borderLeft: "1px solid #e5e5e5", width: "200px", background: "#ffffff" }}>
      {/* Header */}
      <div style={{ flexShrink: 0, padding: "12px 14px 10px", borderBottom: "1px solid #f5f5f5" }}>
        <p style={{ fontSize: "0.625rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "#737373", marginBottom: "8px" }}>
          Photos
        </p>
        <label style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "5px 8px", borderRadius: "6px", border: "1px dashed #d4d4d4",
          fontSize: "0.75rem", color: "#737373", cursor: "pointer", gap: "4px",
        }}>
          <span>+ Upload</span>
          <input type="file" accept="image/*" multiple onChange={handleUpload} style={{ display: "none" }} />
        </label>
      </div>

      {/* Grid */}
      <div style={{ flex: 1, overflowY: "auto", padding: "10px", scrollbarWidth: "none" }}>
        {!assetsLoaded && (
          <p style={{ textAlign: "center", paddingTop: "24px", fontSize: "0.75rem", color: "#a3a3a3" }}>Loading…</p>
        )}
        {assetsLoaded && assets.length === 0 && (
          <p style={{ textAlign: "center", paddingTop: "24px", fontSize: "0.75rem", color: "#a3a3a3", lineHeight: 1.5 }}>
            No photos yet.<br />Upload above.
          </p>
        )}
        {assets.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px" }}>
            {assets.map((asset) => (
              <StoryboardDraggableAsset key={asset.id} asset={asset} size={82} />
            ))}
          </div>
        )}
      </div>

      {assetsLoaded && assets.length > 0 && (
        <div style={{ flexShrink: 0, borderTop: "1px solid #f5f5f5", padding: "8px 14px" }}>
          <p style={{ fontSize: "0.625rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "#a3a3a3", textAlign: "center" }}>
            Drag to cell
          </p>
        </div>
      )}
    </div>
  );
}
