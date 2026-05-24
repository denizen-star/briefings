/**
 * Admin authentication — stateless HMAC-signed session cookie.
 *
 * Strategy:
 *   Login  → verify password against BR_ADMIN_AUTH_SECRET, set cookie
 *            "{expiryMs}.{hmacSha256Hex}" signed with "br-admin:{expiryMs}"
 *   Verify → re-compute HMAC, compare constant-time, check expiry
 *
 * Stateless by design — safe for Netlify serverless cold starts.
 * BR_ADMIN_AUTH_SECRET must be identical across all function instances.
 */

import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import crypto from "crypto";

const ENV_AUTH_SECRET  = "BR_ADMIN_AUTH_SECRET";
export const SESSION_COOKIE = "br_admin_session";
const DEFAULT_TTL_MS   = 8 * 60 * 60 * 1000;
const PAYLOAD_PREFIX   = "br-admin:";

function readAuthSecret(): string | undefined {
  return process.env[ENV_AUTH_SECRET];
}

function isDevBypass(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  if (process.env.BR_DEV_ADMIN_BYPASS === "true") return true;
  return !readAuthSecret();
}

function getSecret(): string {
  return readAuthSecret() ?? "fallback-no-auth";
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
}

function buildCookieValue(nowMs = Date.now(), ttlMs = DEFAULT_TTL_MS): string {
  const expiry  = nowMs + ttlMs;
  const payload = `${PAYLOAD_PREFIX}${expiry}`;
  return `${expiry}.${sign(payload)}`;
}

function verifyCookieValue(value: string): boolean {
  const dot = value.lastIndexOf(".");
  if (dot === -1) return false;
  const expiry  = value.slice(0, dot);
  const mac     = value.slice(dot + 1);
  const expected = sign(`${PAYLOAD_PREFIX}${expiry}`);
  const eBuf = Buffer.from(expected, "hex");
  const mBuf = Buffer.from(mac, "hex");
  if (eBuf.length !== mBuf.length) return false;
  if (!crypto.timingSafeEqual(eBuf, mBuf)) return false;
  return Date.now() < parseInt(expiry, 10);
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function createSession(password: string, ttlMs = DEFAULT_TTL_MS): string | null {
  if (isDevBypass()) return buildCookieValue(Date.now(), ttlMs);
  const adminPassword = readAuthSecret();
  if (!adminPassword) return null;
  const expected = Buffer.from(adminPassword);
  const provided  = Buffer.from(password);
  const match =
    expected.length === provided.length &&
    crypto.timingSafeEqual(expected, provided);
  if (!match) return null;
  return buildCookieValue(Date.now(), ttlMs);
}

export function verifyToken(value: string): boolean {
  return verifyCookieValue(value);
}

export function destroySession(_token: string): void {}

export function isAdminRequest(req: NextRequest): boolean {
  if (isDevBypass()) return true;
  const value = req.cookies.get(SESSION_COOKIE)?.value;
  return value ? verifyToken(value) : false;
}

export async function isAdminSession(): Promise<boolean> {
  if (isDevBypass()) return true;
  const store = await cookies();
  const value = store.get(SESSION_COOKIE)?.value;
  return value ? verifyToken(value) : false;
}

export function buildSessionCookie(cookieValue: string): string {
  const dot    = cookieValue.indexOf(".");
  const expiry = dot > 0 ? parseInt(cookieValue.slice(0, dot), 10) : 0;
  const maxAge = Math.max(0, Math.floor((expiry - Date.now()) / 1000));
  const parts  = [
    `${SESSION_COOKIE}=${cookieValue}`,
    `Max-Age=${maxAge}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax`;
}
