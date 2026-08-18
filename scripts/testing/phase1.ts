import { env } from "../../src/config/env.js";
import type { OrderWithItems, Product, User } from "../../src/types.js";

const baseUrl = `http://127.0.0.1:${env.port}`;

type Json = Record<string, unknown>;

async function request(method: string, path: string, body?: unknown): Promise<{ status: number; json: Json }> {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = (await response.json()) as Json;
  return { status: response.status, json };
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

async function main(): Promise<void> {
  const health = await request("GET", "/health");
  assert(health.status === 200, `Health check failed: ${health.status}`);

  const users = await request("GET", "/users");
  assert(users.status === 200, "GET /users failed");
  const userList = users.json.users as User[];
  assert(userList.length >= 3, "Expected seeded users");

  const createdUser = await request("POST", "/users", {
    email: `phase1-${Date.now()}@example.com`,
    name: "Phase One Tester",
  });
  assert(createdUser.status === 201, "POST /users failed");
  const user = createdUser.json.user as User;

  const duplicate = await request("POST", "/users", { email: user.email, name: "Dup" });
  assert(duplicate.status === 409, `Expected unique email conflict, got ${duplicate.status}`);

  const products = await request("GET", "/products");
  assert(products.status === 200, "GET /products failed");
  const productList = products.json.products as Product[];
  const widget = productList.find((p) => p.sku === "WIDGET-1");
  assert(widget, "Seeded WIDGET-1 missing");
  const stockBefore = widget.stock;

  const orderRes = await request("POST", "/orders", {
    userId: String(user.id),
    items: [{ productId: String(widget.id), quantity: 2 }],
  });
  assert(orderRes.status === 201, `POST /orders failed: ${JSON.stringify(orderRes.json)}`);
  const order = orderRes.json.order as OrderWithItems;
  assert(order.total_cents === widget.price_cents * 2, "Order total mismatch");
  assert(order.items.length === 1, "Expected one order item");

  const productAfter = await request("GET", `/products/${widget.id}`);
  const updated = productAfter.json.product as Product;
  assert(updated.stock === stockBefore - 2, "Stock was not decremented inside the transaction");

  const fetchedOrder = await request("GET", `/orders/${order.id}`);
  assert(fetchedOrder.status === 200, "GET /orders/:id failed");

  const oversized = await request("POST", "/orders", {
    userId: String(user.id),
    items: [{ productId: String(widget.id), quantity: 10_000 }],
  });
  assert(oversized.status === 400, "Expected stock validation failure");

  const afterFail = await request("GET", `/products/${widget.id}`);
  const afterFailProduct = afterFail.json.product as Product;
  assert(
    afterFailProduct.stock === updated.stock,
    "Failed order should have rolled back and left stock unchanged",
  );

  console.log(
    JSON.stringify(
      {
        ok: true,
        phase: 1,
        checks: [
          "health",
          "list users",
          "create user",
          "unique email",
          "create order transaction",
          "stock decrement",
          "insufficient stock rollback",
        ],
      },
      null,
      2,
    ),
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
