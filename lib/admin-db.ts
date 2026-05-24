import { connect } from "@planetscale/database";
import { getPlanetScaleConfig, isDatabaseConfigured } from "@/lib/db";

function getDb() {
  return connect(getPlanetScaleConfig());
}

export async function adminQuery<T = unknown>(sql: string, args: unknown[] = []): Promise<T[]> {
  const db = getDb();
  const result = await db.execute(sql, args);
  return result.rows as T[];
}

export async function adminExec(
  sql: string,
  args: unknown[] = []
): Promise<{ rowsAffected: number; insertId: string }> {
  const db = getDb();
  const result = await db.execute(sql, args);
  return { rowsAffected: result.rowsAffected, insertId: result.insertId };
}

export const DB_ENABLED = isDatabaseConfigured();

/** PlanetScale HTTP driver may return JSON columns as parsed objects; normalise to string. */
export function toJsonString(v: unknown): string | null {
  if (v == null) return null;
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}
