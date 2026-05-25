"use client";

import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import type { AssetRow } from "@/components/storyboard/storyboard-editor-types";

type Props = {
  asset: AssetRow;
  size?: number;
};

export default function StoryboardDraggableAsset({ asset, size = 72 }: Props) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: asset.id });
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      title={asset.caption ?? asset.alt_text ?? `Asset ${asset.id}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width:        `${size}px`,
        height:       `${size}px`,
        flexShrink:   0,
        borderRadius: "6px",
        overflow:     "hidden",
        opacity:      isDragging ? 0.25 : 1,
        cursor:       "grab",
        transition:   "transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease",
        transform:    hovered && !isDragging ? "scale(1.04)" : "scale(1)",
        boxShadow:    hovered && !isDragging
          ? "0 0 0 2px rgba(0,0,0,0.25), 0 4px 12px rgba(0,0,0,0.15)"
          : "0 0 0 1px rgba(0,0,0,0.08)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/api/asset/${asset.id}/thumb`}
        alt={asset.alt_text ?? ""}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        draggable={false}
        loading="lazy"
      />
    </div>
  );
}
