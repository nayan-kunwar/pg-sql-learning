export type User = {
  id: string;
  email: string;
  name: string;
  created_at: Date;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  price_cents: number;
  stock: number;
  created_at: Date;
};

export type Order = {
  id: string;
  user_id: string;
  status: "pending" | "paid" | "cancelled";
  total_cents: number;
  created_at: Date;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price_cents: number;
};

export type OrderWithItems = Order & {
  items: OrderItem[];
};

export type CreateOrderInput = {
  userId: string;
  items: Array<{ productId: string; quantity: number }>;
};
