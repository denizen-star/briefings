# Changelog

## [Unreleased]

### Added
- Admin login with HMAC-signed stateless session cookie (`br_admin_session`)
- Project list dashboard — create, view, and manage projects
- Project detail page — storyboard editor, client access panel, activity dashboard
- Storyboard layout editor — drag-and-drop rows/cells, Band and Justified layout modes, per-row BG color, caption modes, chapter titles
- Asset upload — image and video stored as BLOB in `br_assets`; Sharp pipeline normalizes to JPEG at 2400px (full) / 400px (thumb)
- Vault link publishing — per-project token URL, optional bcrypt passphrase, configurable expiry, per-tab visibility and comment toggles
- Client vault viewer — token-gated storyboard renderer with reveal animations
- Client comment threads — per-cell comment drawer with optimistic posting; `admin` / `client` author enum
- Admin comment view — GET/POST replies to cell threads from the admin panel
- Comment counts endpoint — `GET .../cells/comment-counts` returns per-cell totals
- Analytics tracking — `page_view`, `scroll_depth` (25/50/75/100%), `tab_view`, `page_exit` events written to `br_events`; validated against vault token before insert
- Admin activity dashboard — views, unique sessions, device/browser breakdown, views by day, scroll depth, tab engagement
- Brief Review tab — fitting image grid with per-fitting comment threads
- Manual test checklist — `docs/instructions/standalone-vault-testing.md`

### Security
- Admin cookie: `HttpOnly`, `Secure` (production), `SameSite=Lax`
- Vault cookie: `HttpOnly`, `Secure` (production), `SameSite=Lax`, path-scoped to `/vault/{token}`
- Asset API routes bypass vault auth for admin requests; cross-project requests return 404 not 401
- `BR_DEV_ADMIN_BYPASS` blocked by `NODE_ENV === "production"` guard
- All bcrypt routes declare `export const runtime = "nodejs"` per Next.js requirements
- Full isolation from StyleVault: no `sv_*` tables, no `kervapps` DB, no `app_events`
