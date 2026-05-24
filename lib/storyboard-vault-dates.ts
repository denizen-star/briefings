/** Date helpers for vault link expiry <input type="date"> (UTC-aligned with API). */

export function toDateInputValue(d: Date): string {
  const y  = d.getUTCFullYear();
  const m  = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export function defaultVaultExpiryDateInput(): string {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return toDateInputValue(d);
}
