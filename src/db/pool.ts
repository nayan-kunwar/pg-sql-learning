import pg from "pg";
import { env } from "../config/env.js";
import { log } from "../logger.js";

const { Pool } = pg;

export const pool = new Pool({
  host: env.postgres.host,
  port: env.postgres.port,
  user: env.postgres.user,
  password: env.postgres.password,
  database: env.postgres.database,
  max: env.postgres.poolMax,
  idleTimeoutMillis: env.postgres.idleTimeoutMs,
  connectionTimeoutMillis: env.postgres.connectionTimeoutMs,
});

pool.on("error", (error) => {
  log("error", "Unexpected idle client error", { error: error.message });
});

export async function closePool(): Promise<void> {
  await pool.end();
  log("info", "PostgreSQL pool closed");
}
