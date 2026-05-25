# Standalone Vault — Manual Test Checklist

Run through all steps in order against a fresh environment before each production deploy.
Open an incognito window for all client-side steps.

---

## 1. Admin login

- Navigate to `/admin`
- Enter wrong password → should see "Invalid password" error, no redirect
- Enter correct `BR_ADMIN_AUTH_SECRET` value → redirects to `/admin` project list
- Refresh `/admin` → stays logged in (cookie persists)
- Visit `/admin/login` while already logged in → redirects to `/admin`

---

## 2. Create a project

- Click **New project**
- Enter a title and client name → submit
- Should redirect to project detail page
- Title and client name visible in the header

---

## 3. Upload an asset

- On the project detail page, open the Storyboard editor
- Click **Upload** in the asset panel (or the upload button in a cell)
- Upload a JPEG or PNG image
- Thumbnail should appear in the asset panel within a few seconds
- Upload a second file — confirm both show in the panel

---

## 4. Build a layout

- In the Storyboard editor, click **Add row**
- Set the row to **Band** or **Justified** pattern with 2 cells
- Drag an asset from the panel onto each cell (or click a cell and pick from the modal)
- Both cells should show the assigned image thumbnail
- Save status should show **Saved** (auto-saves after edits)

---

## 5. Publish a vault link

- Scroll to the **Client access** section
- Enable **Storyboard** toggle
- Set an expiry date (at least a few days out)
- Optionally set a passphrase
- Click **Publish**
- Confirm a vault URL appears (e.g. `/vault/abc123...`)

---

## 6. Client view — storyboard renders

- Copy the vault URL
- Open in an incognito window
- If no passphrase: storyboard should render immediately
- Images should load, layout matches what was built in the editor

---

## 7. Passphrase flow (if enabled)

- With a passphrase set on the link, open the vault URL in incognito
- A password form should appear
- Enter wrong passphrase → error message, no redirect
- Enter correct passphrase → storyboard renders
- Refresh page → stays unlocked (path-scoped cookie)

---

## 8. Comments — client posting

- On the vault link, ensure **Storyboard comments** is enabled
- In incognito, hover a storyboard cell → comment button (speech bubble) appears
- Click it → comment drawer opens
- Type a comment and submit → comment appears in the thread with a timestamp
- Reload → comment persists

**Blocked path:**
- Regenerate the link with comments disabled
- Open the new vault URL → comment button should not appear
- Try `POST /api/vault/projects/{id}/cells/0/comments` directly → 404

---

## 9. Analytics — events recording

- After viewing the vault in incognito (step 6 or 7), wait ~10 seconds
- In the admin panel, go to the project detail page
- Scroll to the **Activity** section
- **Total views** should be ≥ 1, **Unique sessions** ≥ 1
- **Views by day** should show today's date with a count

**DB verification (optional):**
```sql
SELECT event_type, page_url, session_id, timestamp
FROM br_events
ORDER BY timestamp DESC
LIMIT 10;
```
Should see `page_view` row(s) with `page_url` containing `/vault/{token}`.

---

## 10. Regenerate vault link

- In admin, click **Regenerate** on the Client access panel
- Old vault URL → should return 404 (link row deleted)
- New URL → storyboard loads normally
- Analytics from old token are gone (filtered by URL); new token starts fresh

---

## 11. Expired link

- Set expiry to a past date (edit directly in DB, or wait):
  ```sql
  UPDATE br_vault_links SET expires_at = '2020-01-01' WHERE project_id = ?;
  ```
- Open vault URL → should show "This link has expired" screen
- No storyboard content visible

---

## Security spot-checks

- `GET /api/asset/{id}/image` with no token → 401
- `GET /api/asset/{id}/image` with token from a different project → 404
- `GET /api/admin/projects` with no admin cookie → 401
- `POST /api/analytics/event` with a fake token → 401

---

## Isolation check (run before every production deploy)

```bash
grep -r "sv_\|kervapps\|app_events\|StyleVault\|STYLIST_ID" . \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.next
```

Expected output: empty (no matches).
