import { type Config, connect } from "@planetscale/database";

export function getPlanetScaleConfig(): Config {
  const url = process.env.DATABASE_URL?.trim();
  if (url) return { url };
  return {
    host:     process.env.DATABASE_HOST!,
    username: process.env.DATABASE_USERNAME!,
    password: process.env.DATABASE_PASSWORD!,
  };
}

export function isDatabaseConfigured(): boolean {
  if (process.env.DATABASE_URL?.trim()) return true;
  return Boolean(
    process.env.DATABASE_HOST &&
    process.env.DATABASE_USERNAME &&
    process.env.DATABASE_PASSWORD
  );
}

const db = connect(getPlanetScaleConfig());

export async function query<T = unknown>(
  sql: string,
  args: unknown[] = []
): Promise<T[]> {
  const result = await db.execute(sql, args);
  return result.rows as T[];
}
