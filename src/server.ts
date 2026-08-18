import { createServer } from "node:http";
import { env } from "./config/env.js";
import { closePool, pool } from "./db/pool.js";
import { AppError, ValidationError } from "./errors.js";
import { asObject, requiredInteger, requiredString, Router, sendError, sendJson } from "./http.js";
import { log } from "./logger.js";
import { store } from "./services/store.js";

const router = new Router();

router.get("/health", async (_req, res) => {
  await pool.query("SELECT 1");
  sendJson(res, 200, { ok: true, database: "up" });
});

router.get("/users", async (_req, res) => {
  sendJson(res, 200, { users: await store.listUsers() });
});

router.get("/users/:id", async (_req, res, params) => {
  sendJson(res, 200, { user: await store.getUser(requiredParam(params, "id")) });
});

router.post("/users", async (_req, res, _params, body) => {
  const obj = asObject(body);
  const user = await store.createUser({
    email: requiredString(obj, "email"),
    name: requiredString(obj, "name"),
  });
  sendJson(res, 201, { user });
});

router.get("/products", async (_req, res) => {
  sendJson(res, 200, { products: await store.listProducts() });
});

router.get("/products/:id", async (_req, res, params) => {
  sendJson(res, 200, { product: await store.getProduct(requiredParam(params, "id")) });
});

router.post("/products", async (_req, res, _params, body) => {
  const obj = asObject(body);
  const product = await store.createProduct({
    sku: requiredString(obj, "sku"),
    name: requiredString(obj, "name"),
    price_cents: requiredInteger(obj, "price_cents"),
    stock: requiredInteger(obj, "stock"),
  });
  sendJson(res, 201, { product });
});

router.get("/orders", async (_req, res) => {
  sendJson(res, 200, { orders: await store.listOrders() });
});

router.get("/orders/:id", async (_req, res, params) => {
  sendJson(res, 200, { order: await store.getOrder(requiredParam(params, "id")) });
});

router.post("/orders", async (_req, res, _params, body) => {
  const obj = asObject(body);
  const userId = requiredString(obj, "userId");
  const itemsRaw = obj.items;
  if (!Array.isArray(itemsRaw)) {
    throw new ValidationError("Field items must be an array");
  }
  const items = itemsRaw.map((item, index) => {
    if (typeof item !== "object" || item === null) {
      throw new ValidationError(`items[${index}] must be an object`);
    }
    const record = item as Record<string, unknown>;
    return {
      productId: requiredString(record, "productId"),
      quantity: requiredInteger(record, "quantity"),
    };
  });
  const order = await store.createOrder({ userId, items });
  sendJson(res, 201, { order });
});

const server = createServer((req, res) => {
  void router.handle(req, res).catch((error: unknown) => {
    if (!(error instanceof AppError)) {
      log("error", "Unhandled request error", {
        error: error instanceof Error ? error.message : String(error),
        path: req.url,
      });
    }
    sendError(res, error);
  });
});

function requiredParam(params: Record<string, string>, key: string): string {
  const value = params[key];
  if (!value) {
    throw new ValidationError(`Missing path parameter ${key}`);
  }
  return value;
}

async function shutdown(signal: string): Promise<void> {
  log("info", "Shutting down", { signal });
  server.close();
  await closePool();
  process.exit(0);
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});
process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

server.listen(env.port, () => {
  log("info", "HTTP server listening", { port: env.port });
});
