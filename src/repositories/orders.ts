import type { CreateOrderInput, Order, OrderItem, OrderWithItems } from "../types.js";
import { query, withTransaction } from "../db/query.js";
import { NotFoundError, ValidationError } from "../errors.js";

export async function listOrders(): Promise<Order[]> {
  const result = await query<Order>(
    "SELECT id, user_id, status, total_cents, created_at FROM orders ORDER BY id",
  );
  return result.rows;
}

export async function getOrderById(id: string): Promise<OrderWithItems> {
  const orderResult = await query<Order>(
    "SELECT id, user_id, status, total_cents, created_at FROM orders WHERE id = $1",
    [id],
  );
  const order = orderResult.rows[0];
  if (!order) {
    throw new NotFoundError(`Order ${id} not found`);
  }

  const itemsResult = await query<OrderItem>(
    "SELECT id, order_id, product_id, quantity, unit_price_cents FROM order_items WHERE order_id = $1 ORDER BY id",
    [id],
  );

  return { ...order, items: itemsResult.rows };
}

export async function createOrder(input: CreateOrderInput): Promise<OrderWithItems> {
  if (input.items.length === 0) {
    throw new ValidationError("Order must contain at least one item");
  }

  return withTransaction(async (client) => {
    const user = await client.query("SELECT id FROM users WHERE id = $1", [input.userId]);
    if (!user.rows[0]) {
      throw new NotFoundError(`User ${input.userId} not found`);
    }

    const items: OrderItem[] = [];
    let totalCents = 0;

    for (const item of input.items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new ValidationError("Item quantity must be a positive integer");
      }

      const productResult = await client.query<{
        id: string;
        price_cents: number;
        stock: number;
      }>("SELECT id, price_cents, stock FROM products WHERE id = $1 FOR UPDATE", [item.productId]);

      const product = productResult.rows[0];
      if (!product) {
        throw new NotFoundError(`Product ${item.productId} not found`);
      }
      if (product.stock < item.quantity) {
        throw new ValidationError(
          `Insufficient stock for product ${item.productId}: have ${product.stock}, need ${item.quantity}`,
        );
      }

      await client.query("UPDATE products SET stock = stock - $1 WHERE id = $2", [
        item.quantity,
        item.productId,
      ]);

      totalCents += product.price_cents * item.quantity;
      items.push({
        id: "pending",
        order_id: "pending",
        product_id: product.id,
        quantity: item.quantity,
        unit_price_cents: product.price_cents,
      });
    }

    const orderResult = await client.query<Order>(
      `INSERT INTO orders (user_id, status, total_cents)
       VALUES ($1, 'pending', $2)
       RETURNING id, user_id, status, total_cents, created_at`,
      [input.userId, totalCents],
    );
    const order = orderResult.rows[0];
    if (!order) {
      throw new Error("INSERT did not return an order row");
    }

    const persistedItems: OrderItem[] = [];
    for (const item of items) {
      const itemResult = await client.query<OrderItem>(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents)
         VALUES ($1, $2, $3, $4)
         RETURNING id, order_id, product_id, quantity, unit_price_cents`,
        [order.id, item.product_id, item.quantity, item.unit_price_cents],
      );
      const persisted = itemResult.rows[0];
      if (!persisted) {
        throw new Error("INSERT did not return an order_item row");
      }
      persistedItems.push(persisted);
    }

    return { ...order, items: persistedItems };
  });
}
