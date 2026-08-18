import { config } from "dotenv";

config();

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function integer(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) {
    throw new Error(`Environment variable ${name} must be an integer`);
  }
  return parsed;
}

export const env = {
  port: integer("PORT", 3000),
  postgres: {
    host: required("POSTGRES_HOST"),
    port: integer("POSTGRES_PORT", 5433),
    user: required("POSTGRES_USER"),
    password: required("POSTGRES_PASSWORD"),
    database: required("POSTGRES_DB"),
    poolMax: integer("PGPOOL_MAX", 10),
    idleTimeoutMs: integer("PGPOOL_IDLE_TIMEOUT_MS", 10_000),
    connectionTimeoutMs: integer("PGPOOL_CONNECTION_TIMEOUT_MS", 5_000),
  },
};
