import "dotenv/config";
import pg from "pg";
import { readFile } from "node:fs/promises";
export async function connect() {
  if (
    process.argv.includes("--preview") &&
    process.env.NODE_ENV !== "production"
  ) {
    const { PGlite } = await import("@electric-sql/pglite");
    const db = new PGlite("./.preview");
    await db.exec(
      await readFile(new URL("../sql/schema.sql", import.meta.url), "utf8"),
    );
    return db;
  }
  if (!process.env.DATABASE_URL) throw Error("Set DATABASE_URL");
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 4,
    connectionTimeoutMillis: 10000,
  });
  pool.on("error", (e) => console.error("Postgres connection error", e.code));
  // Refuse to serve a new release against an unmigrated catalog.
  await pool.query("SELECT id, due_date, loan_id FROM books LIMIT 1");
  return pool;
}
