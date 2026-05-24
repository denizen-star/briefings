/**
 * Per-project theme system.
 * Stored as theme_config JSON in br_projects.theme_config.
 * Null → DEFAULT_THEME (light mode defaults matching the design spec).
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export type VaultTemplate =
  | "masthead"
  | "sketchbook"
  | "metropolis"
  | "placard"
  | "deck-centered"
  | "deck-sidebar";

export type StoryboardTheme = {
  template:       VaultTemplate;
  page_bg:        string;
  title_color:    string;
  caption_color:  string;
  show_captions?: boolean;
};

// ─── Defaults (light mode) ────────────────────────────────────────────────────

export const DEFAULT_THEME: StoryboardTheme = {
  template:      "masthead",
  page_bg:       "#ffffff",
  title_color:   "#111111",
  caption_color: "#ffffff",  // overlaid on images with dark gradient
  show_captions: true,
};

// ─── Palettes ─────────────────────────────────────────────────────────────────

export type PaletteEntry = {
  id:    string;
  label: string;
  value: string;
};

/** Background color swatches — light-first for executive briefs. */
export const BG_PALETTE: PaletteEntry[] = [
  // Light
  { id: "white",     label: "White",          value: "#ffffff" },
  { id: "snow",      label: "Snow",           value: "#fafafa" },
  { id: "surface",   label: "Light Gray",     value: "#f8f9fa" },
  { id: "stone",     label: "Warm Stone",     value: "#f4f0eb" },
  { id: "linen",     label: "Natural Linen",  value: "#ede8df" },
  { id: "parchment", label: "Parchment",      value: "#f2ede4" },
  { id: "sage",      label: "Sage Mist",      value: "#e6ebe4" },
  // Dark (per-project option)
  { id: "slate",     label: "Slate",          value: "#0f1923" },
  { id: "charcoal",  label: "Charcoal",       value: "#1c1c1e" },
  { id: "void",      label: "Rich Black",     value: "#0a0a0a" },
  { id: "navy",      label: "Midnight Navy",  value: "#0d0d1a" },
];

/** Text color swatches. */
export const TEXT_PALETTE: PaletteEntry[] = [
  { id: "black",     label: "Near Black",     value: "#111111" },
  { id: "dark",      label: "Dark Gray",      value: "#374151" },
  { id: "mid",       label: "Mid Gray",       value: "#6b7280" },
  { id: "muted",     label: "Muted",          value: "#9ca3af" },
  { id: "white",     label: "White",          value: "#ffffff" },
  { id: "cream",     label: "Cream",          value: "#fafafa" },
  { id: "sand",      label: "Sand",           value: "#d4c5a9" },
];

// ─── Resolver ─────────────────────────────────────────────────────────────────

const DECK_TEMPLATES: VaultTemplate[] = ["deck-centered", "deck-sidebar"];

export function resolveTheme(raw: string | null): StoryboardTheme {
  if (!raw) return { ...DEFAULT_THEME };
  try {
    const parsed = (typeof raw === "string" ? JSON.parse(raw) : raw) as Partial<StoryboardTheme>;
    const template = parsed.template ?? DEFAULT_THEME.template;
    const showCaptionsDefault = !DECK_TEMPLATES.includes(template);
    const show_captions =
      typeof parsed.show_captions === "boolean"
        ? parsed.show_captions
        : showCaptionsDefault;
    return {
      template,
      page_bg:      parsed.page_bg      ?? DEFAULT_THEME.page_bg,
      title_color:  parsed.title_color  ?? DEFAULT_THEME.title_color,
      caption_color: parsed.caption_color ?? DEFAULT_THEME.caption_color,
      show_captions,
    };
  } catch {
    return { ...DEFAULT_THEME };
  }
}
