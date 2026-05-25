"use client";

import type { VaultTemplate } from "@/lib/storyboard-theme";

const TEMPLATES: { id: VaultTemplate; title: string }[] = [
  { id: "masthead",      title: "1. The Masthead" },
  { id: "sketchbook",    title: "2. The Sketchbook" },
  { id: "metropolis",    title: "3. The Metropolis" },
  { id: "placard",       title: "4. The Museum Placard" },
  { id: "deck-centered", title: "5. The Deck (Centered)" },
  { id: "deck-sidebar",  title: "6. The Deck (Sidebar)" },
];

type Props = {
  value:    VaultTemplate;
  onChange: (template: VaultTemplate) => void;
};

export default function TemplateSelector({ value, onChange }: Props) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as VaultTemplate)}
      style={{
        background: "transparent", border: "none", outline: "none",
        color: "#525252", fontSize: "0.75rem", cursor: "pointer",
        padding: "0 6px",
      }}
      aria-label="Visual template"
    >
      {TEMPLATES.map((t) => (
        <option key={t.id} value={t.id}>{t.title}</option>
      ))}
    </select>
  );
}
