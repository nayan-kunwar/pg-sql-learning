import type { Product } from "../types.js";
import { query } from "../db/query.js";
import { ConflictError, NotFoundError } from "../errors.js";

export async function listProducts(): Promise<Product[]> {
  const result = await query<Product>(
    "SELECT id, sku, name, price_cents, stock, created_at FROM products ORDER BY id",
  );
  return result.rows;
}

export async function getProductById(id: string): Promise<Product> {
  const result = await query<Product>(
    "SELECT id, sku, name, price_cents, stock, created_at FROM products WHERE id = $1",
    [id],
  );
  const product = result.rows[0];
  if (!product) {
    throw new NotFoundError(`Product ${id} not found`);
  }
  return product;
}

export async function createProduct(input: {
  sku: string;
  name: string;
  price_cents: number;
  stock: number;
}): Promise<Product> {
  try {
    const result = await query<Product>(
      `INSERT INTO products (sku, name, price_cents, stock)
       VALUES ($1, $2, $3, $4)
       RETURNING id, sku, name, price_cents, stock, created_at`,
      [input.sku, input.name, input.price_cents, input.stock],
    );
    const product = result.rows[0];
    if (!product) {
      throw new Error("INSERT did not return a product row");
    }
    return product;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      throw new ConflictError(`SKU already exists: ${input.sku}`);
    }
    throw error;
  }
}
