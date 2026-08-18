import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "./pool.js";
import { log } from "../logger.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

async function applySqlDirectory(relativeDir: string): Promise<void> {
  const dir = path.join(rootDir, relativeDir);
  const files = (await readdir(dir)).filter((name) => name.endsWith(".sql")).sort();

  for (const file of files) {
    const sql = await readFile(path.join(dir, file), "utf8");
    log("info", "Applying SQL file", { file: `${relativeDir}/${file}` });
    await pool.query(sql);
  }
}

export async function migrate(): Promise<void> {
  await applySqlDirectory("sql/schema");
}

async function main(): Promise<void> {
  try {
    await migrate();
    log("info", "Migration complete");
  } finally {
    await pool.end();
  }
}

const isDirectRun = process.argv[1]?.includes("migrate.ts");
if (isDirectRun) {
  main().catch((error: unknown) => {
    log("error", "Migration failed", { error: error instanceof Error ? error.message : String(error) });
    process.exit(1);
  });
}
