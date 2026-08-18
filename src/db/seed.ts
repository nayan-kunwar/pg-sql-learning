import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "./pool.js";
import { log } from "../logger.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export async function seed(): Promise<void> {
  const dir = path.join(rootDir, "sql/seed");
  const files = (await readdir(dir)).filter((name) => name.endsWith(".sql")).sort();

  for (const file of files) {
    const sql = await readFile(path.join(dir, file), "utf8");
    log("info", "Applying seed file", { file: `sql/seed/${file}` });
    await pool.query(sql);
  }
}

async function main(): Promise<void> {
  try {
    await seed();
    log("info", "Seed complete");
  } finally {
    await pool.end();
  }
}

const isDirectRun = process.argv[1]?.includes("seed.ts");
if (isDirectRun) {
  main().catch((error: unknown) => {
    log("error", "Seed failed", { error: error instanceof Error ? error.message : String(error) });
    process.exit(1);
  });
}
