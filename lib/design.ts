// ─── Motion ──────────────────────────────────────────────────────────────────

export const EASE_VOGUE = [0.16, 1, 0.3, 1] as const;

export const DURATION = {
  fast: 0.3,
  base: 0.6,
  luxe: 1.5,
} as const;

export const TRANSITION_VOGUE = {
  ease: EASE_VOGUE,
  duration: DURATION.luxe,
} as const;

export const TRANSITION_BASE = {
  ease: EASE_VOGUE,
  duration: DURATION.base,
} as const;

// ─── Framer Motion variant presets ───────────────────────────────────────────

export const VARIANTS_FADE_UP = {
  hidden:  { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: TRANSITION_BASE },
} as const;

export const VARIANTS_FADE_IN = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: TRANSITION_VOGUE },
} as const;

export const VARIANTS_STAGGER = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.07 } },
} as const;

// ─── Media helpers ────────────────────────────────────────────────────────────

export const isVideo = (src: string): boolean =>
  src.endsWith(".mp4") || src.endsWith("/video");
