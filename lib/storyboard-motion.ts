import { DURATION, EASE_VOGUE } from "@/lib/design";

export const STORYBOARD_STAGGER_SEC = 0.07;
export const STORYBOARD_STAGGER_MAX_DELAY_SEC = 0.55;

export function storyboardStaggerDelay(staggerIndex: number): number {
  return Math.min(
    staggerIndex * STORYBOARD_STAGGER_SEC,
    STORYBOARD_STAGGER_MAX_DELAY_SEC
  );
}

export function storyboardRevealTransition(
  staggerIndex: number,
  reducedMotion: boolean | null
): { duration: number; ease: readonly [number, number, number, number]; delay: number } {
  if (reducedMotion) {
    return { duration: 0.2, ease: EASE_VOGUE, delay: 0 };
  }
  return {
    duration: DURATION.base,
    ease:     EASE_VOGUE,
    delay:    storyboardStaggerDelay(staggerIndex),
  };
}

export function storyboardPillEntranceTransition(
  reducedMotion: boolean | null
): { duration: number; ease: readonly [number, number, number, number] } {
  return reducedMotion
    ? { duration: 0.15, ease: EASE_VOGUE }
    : { duration: DURATION.fast, ease: EASE_VOGUE };
}
