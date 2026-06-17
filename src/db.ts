import { Pool } from "pg";
import { readFileSync } from "fs";
import { join } from "path";

export const db = new Pool({
  user: process.env.BACKEND_USER,
  host: process.env.BACKEND_HOST || 'postgres',
  database: process.env.BACKEND_DB,
  password: process.env.BACKEND_PASSWORD,
  port: Number(process.env.BACKEND_PORT) || 5432,
});

export async function runMigrations() {
  try {
    const schema = readFileSync(join(process.cwd(), 'src/db/schema.sql'), 'utf-8');
    await db.query(schema);
    console.log('[db] Migrations ran successfully');
  } catch (error) {
    console.error('[db] Migration failed:', error);
    process.exit(1);
  }
}