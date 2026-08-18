import * as users from "../repositories/users.js";
import * as products from "../repositories/products.js";
import * as orders from "../repositories/orders.js";
import type { CreateOrderInput } from "../types.js";

export const store = {
  listUsers: users.listUsers,
  getUser: users.getUserById,
  createUser: users.createUser,
  listProducts: products.listProducts,
  getProduct: products.getProductById,
  createProduct: products.createProduct,
  listOrders: orders.listOrders,
  getOrder: orders.getOrderById,
  createOrder: (input: CreateOrderInput) => orders.createOrder(input),
};
