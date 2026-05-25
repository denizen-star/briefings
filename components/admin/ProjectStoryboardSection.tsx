"use client";

import { useState } from "react";
import StoryboardLayoutTab, { type StoryboardTabProject } from "@/components/admin/StoryboardLayoutTab";

type Props = {
  project: StoryboardTabProject;
};

export default function ProjectStoryboardSection({ project: initialProject }: Props) {
  const [project, setProject] = useState<StoryboardTabProject>(initialProject);

  function handleSaved(updated: Partial<StoryboardTabProject>) {
    setProject((prev) => ({ ...prev, ...updated }));
  }

  return (
    <div style={{
      background: "#ffffff", border: "1px solid var(--color-border)",
      borderRadius: "var(--radius-card, 8px)",
      overflow: "hidden",
      display: "flex", flexDirection: "column",
      minHeight: "600px",
    }}>
      <StoryboardLayoutTab project={project} onSaved={handleSaved} />
    </div>
  );
}
