# Design Spec — Briefings App

**Status:** APPROVED  
**Produced by:** Agent 07 — Design System

---

## 1. Brand & Identity

| Item | Decision |
|------|----------|
| Product name | **Briefings** |
| Admin login label | "Briefings" |
| Client viewer logo | Placeholder slot for uploaded logo image; wordmark "Briefings" until set |
| Tagline / sub-copy | None in v1 |

---

## 2. Product Purpose & Design Direction

**Briefings is a brief delivery and review tool for teams at the intersection of tech, pharmaceutical, and adtech.**

Clients are executives, brand leads, regulatory reviewers, and campaign strategists. The product must feel like it was built specifically for them — not adapted from something else.

**Principles:**

- **Remarkable over minimal.** Whitespace and restraint are tools for confidence, not cost-cutting. Every element earns its place.
- **Readability is the product.** Brief content — layouts, copy, imagery — must be the most legible thing on the page. Chrome defers to content.
- **Institutional authority.** The aesthetic sits between a McKinsey deck and a Stripe dashboard. Precise, well-kerned, unhurried.
- **Consistent accent discipline.** Slate blue is used for interactive elements and active states only — never decoratively. All other color is grayscale.
- **No dark mode in v1.** Light mode is deliberate; it reads as professional in clinical, boardroom, and agency screen-share contexts.

---

## 3. Color Palette

### Base (grayscale)

| Token | Hex | Use |
|-------|-----|-----|
| `--color-background` | `#FFFFFF` | Page / viewport fill |
| `--color-surface` | `#F8F9FA` | Cards, sidebar, panels |
| `--color-surface-raised` | `#F0F2F4` | Hover states, secondary panels |
| `--color-text-primary` | `#111111` | Body, headings |
| `--color-text-secondary` | `#4B5563` | Subtitles, metadata |
| `--color-text-muted` | `#9CA3AF` | Placeholders, disabled states |
| `--color-border` | `#E5E7EB` | Dividers, input borders |
| `--color-border-subtle` | `#F3F4F6` | Hairline separators |

### Accent (slate blue — interactive only)

| Token | Hex | Use |
|-------|-----|-----|
| `--color-accent` | `#3B6EF5` | Primary buttons, active tab indicator, links |
| `--color-accent-hover` | `#2D5CE8` | Button hover / focus ring |
| `--color-accent-subtle` | `#EFF4FF` | Selected row tint, chip backgrounds |
| `--color-accent-text` | `#1E40AF` | Accent text on light backgrounds |

### Semantic

| Token | Hex | Use |
|-------|-----|-----|
| `--color-destructive` | `#DC2626` | Delete actions, error states |
| `--color-success` | `#16A34A` | Published / confirmed states |
| `--color-warning` | `#D97706` | Expiry warnings, draft status |

---

## 4. Typography

**Font:** [Geist](https://vercel.com/font) — loaded via `next/font/google` or Vercel CDN.

| Token | Value |
|-------|-------|
| `--font-display` | `'Geist', system-ui, sans-serif` |
| `--font-body` | `'Geist', system-ui, sans-serif` |
| `--font-mono` | `'Geist Mono', monospace` — token values, timestamps, IDs only |

### Type scale

| Role | Size | Weight | Line-height | Tracking |
|------|------|--------|-------------|---------|
| Heading 1 | 28px / 1.75rem | 600 | 1.2 | -0.01em |
| Heading 2 | 22px / 1.375rem | 600 | 1.25 | -0.01em |
| Heading 3 | 18px / 1.125rem | 600 | 1.3 | 0 |
| Body | 15px / 0.9375rem | 400 | 1.65 | 0 |
| Label / UI | 13px / 0.8125rem | 500 | 1.4 | 0.01em |
| Caption | 12px / 0.75rem | 400 | 1.5 | 0 |
| Overline | 11px / 0.6875rem | 600 | 1.3 | 0.06em uppercase |

---

## 5. Layout Tokens

| Token | Value |
|-------|-------|
| `--nav-height` | `56px` |
| `--sidebar-width` | `240px` |
| `--radius-media` | `6px` |
| `--radius-card` | `8px` |
| `--radius-button` | `6px` |
| `--radius-input` | `6px` |
| `--ease-default` | `cubic-bezier(0.4, 0, 0.2, 1)` |
| `--ease-spring` | Framer Motion `spring({ stiffness: 300, damping: 30 })` |

---

## 6. Component Spec

### Client Viewer — Nav Bar

- Fixed top, full-width, `height: 56px`, `background: white`, `border-bottom: 1px solid var(--color-border)`
- **Left:** Logo image slot (32×32px) with "Briefings" wordmark fallback — Heading 3 weight, `--color-text-primary`
- **Right:** Tab strip — "Storyboard" and "Brief Review" (when brief review content qualifies)
- Active tab indicator: `2px solid var(--color-accent)` bottom border; tab text weight shifts 400 → 600 on active
- No background fill on active tab — the indicator line is sufficient
- Mobile: tab strip scrolls horizontally; logo stays fixed left

### Client Viewer — Password Gate

- Full-page `--color-surface` background
- Centered card: `max-width: 400px`, `background: white`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius-card)`, `padding: 48px 40px`
- Project title in Heading 2, client name in Body `--color-text-secondary` above it
- "Access code" label (not "password") — input + "Continue →" primary button
- No illustration, no texture, no hero image

### Client Viewer — Brief Layout (Storyboard)

- Border radius: `var(--radius-media)` (6px) on all media cells
- Captions: overlaid at bottom, `linear-gradient(transparent, rgba(0,0,0,0.5))`, white Geist 12px / 400
- Row gap: `6px` between cells; `10px` between rows
- No cell borders or outlines — media bleeds to its container edge

### Client Viewer — Brief Review Tab (Fittings)

- Grid layout, configurable aspect ratio (default `4/5` portrait)
- `border-radius: var(--radius-media)` on each item
- No labels by default; overline caption on hover

### Client Viewer — Comment Drawer

- Triggered by clicking any cell or brief review item
- Slides in from right: `width: 380px`, full viewport height, `background: white`, `border-left: 1px solid var(--color-border)`, `padding: 24px`
- Framer Motion spring: `damping: 28, stiffness: 280`, `x: 380 → 0`
- Admin messages: left-aligned, `background: var(--color-surface)`, `border-radius: 6px 6px 6px 0`
- Client messages: right-aligned, `background: var(--color-accent-subtle)`, `border-radius: 6px 6px 0 6px`
- Author label in Overline above each message
- Timestamp in Caption `--color-text-muted`
- Composer: `<textarea>` pinned to drawer bottom, "Send" primary button
- Closes on Escape or clicking outside the drawer

### Client Viewer — Expired / Inaccessible Screen

- No nav chrome; centered content
- Copy: **"This brief is no longer available."**
- Subtext: "Please contact your account lead for access."
- Wordmark at top-center; nothing else

### Admin — Sidebar

- Fixed left, `width: 240px`, `height: 100vh`, `background: var(--color-surface)`, `border-right: 1px solid var(--color-border)`
- Top section: "Briefings" wordmark + user initials avatar (gray circle)
- Nav items: Projects, Settings
- Active item: left `3px solid var(--color-accent)` bar, `background: var(--color-accent-subtle)`, `color: var(--color-accent-text)`
- Bottom: Logout (Ghost button style, `--color-text-muted`)

### Admin — Storyboard / Layout Editor

- Right panel (remaining width after sidebar)
- Row cards: `background: white`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius-card)`, `padding: 16px`, `margin-bottom: 8px`
- DnD drag handle: `⠿` icon, visible on row hover, `--color-text-muted`
- Empty cell slot: dashed `1px var(--color-border)`, `border-radius: var(--radius-media)`, centered "+" icon in `--color-text-muted`
- Theme picker: horizontal strip of color swatches + template name labels below

### Buttons

| Variant | Style |
|---------|-------|
| Primary | `background: var(--color-accent)`, `color: white`, `border-radius: var(--radius-button)`, `padding: 8px 16px`, weight 500 |
| Secondary | `background: transparent`, `border: 1px solid var(--color-border)`, `color: var(--color-text-primary)` |
| Destructive | `background: transparent`, `border: 1px solid var(--color-destructive)`, `color: var(--color-destructive)` |
| Ghost | No border, `color: var(--color-text-secondary)`, hover: `background: var(--color-surface)` |

### Form Inputs

- `height: 36px`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius-input)`, `padding: 0 12px`
- Focus: `border-color: var(--color-accent)`, `box-shadow: 0 0 0 3px var(--color-accent-subtle)`
- Label: Label / UI scale, `--color-text-secondary`, `margin-bottom: 6px`
- Error: `border-color: var(--color-destructive)`, error message in Caption below

---

## 7. Motion

- **Brief cell entrance:** `opacity: 0 → 1`, `y: 12 → 0`, staggered 30ms per cell, `duration: 0.35s`, `ease-default`
- **Tab switch:** Spring transition on tab indicator position (`stiffness: 300, damping: 30`); new tab content fades in 180ms
- **Comment drawer:** `x: 380 → 0`, spring `damping: 28, stiffness: 280`; backdrop `opacity: 0 → 0.15`
- **No looping, pulsing, or decorative animation anywhere**

---

## 8. Mobile Breakpoints

| Breakpoint | Behavior |
|------------|----------|
| `< 768px` | Single-column brief layout; comment drawer becomes bottom sheet; admin sidebar becomes top hamburger drawer |
| `768–1024px` | 2-column max; admin sidebar collapses to 56px icon strip |
| `> 1024px` | Full layout as specced |

---

## 9. Patterns to Avoid

- Dark backgrounds or dark chrome on the client viewer (light mode is intentional)
- Decorative color beyond the slate blue accent — no gradients, tints, or illustrative fills
- Brand elements from any existing product suite
- Dense, small-type layouts — readability is non-negotiable for this audience
- Animations that compete with brief content — all motion should direct attention, not demand it

---

## 10. Industry Context Notes

The tool will be used to present briefs in **tech, pharmaceutical, and adtech** contexts. Design decisions should hold up in:

- A pharma brand team's compliance review (printed or screen-shared in a regulated environment)
- An adtech platform's campaign brief presented to a VP of Marketing
- A tech company's product positioning brief reviewed by C-suite

This means: no visual noise, no clever micro-interactions that distract, no ambiguity in hierarchy. The brief content must be indisputably the most important thing on the page.
