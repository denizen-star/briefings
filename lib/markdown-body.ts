/**
 * Minimal inline markdown → sanitized HTML.
 * Handles: **bold**, *italic*, paragraph breaks, line breaks.
 * Used by VaultStoryboardRowChrome for row descriptions.
 */
export function renderMarkdownBody(md: string | null | undefined): string {
  if (!md?.trim()) return "";
  const escaped = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .split(/\n\n+/)
    .map((p) => `<p style="margin:0 0 0.5em">${p.replace(/\n/g, "<br />")}</p>`)
    .join("");
}
