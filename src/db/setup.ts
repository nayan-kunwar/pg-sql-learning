import { migrate } from "./migrate.js";
import { seed } from "./seed.js";
import { pool } from "./pool.js";
import { log } from "../logger.js";

async function main(): Promise<void> {
  try {
    await migrate();
    await seed();
    log("info", "Database setup complete");
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  log("error", "Database setup failed", { error: error instanceof Error ? error.message : String(error) });
  process.exit(1);
});
