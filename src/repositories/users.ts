import type { User } from "../types.js";
import { query } from "../db/query.js";
import { ConflictError, NotFoundError } from "../errors.js";

export async function listUsers(): Promise<User[]> {
  const result = await query<User>("SELECT id, email, name, created_at FROM users ORDER BY id");
  return result.rows;
}

export async function getUserById(id: string): Promise<User> {
  const result = await query<User>("SELECT id, email, name, created_at FROM users WHERE id = $1", [id]);
  const user = result.rows[0];
  if (!user) {
    throw new NotFoundError(`User ${id} not found`);
  }
  return user;
}

export async function createUser(input: { email: string; name: string }): Promise<User> {
  try {
    const result = await query<User>(
      `INSERT INTO users (email, name)
       VALUES ($1, $2)
       RETURNING id, email, name, created_at`,
      [input.email, input.name],
    );
    const user = result.rows[0];
    if (!user) {
      throw new Error("INSERT did not return a user row");
    }
    return user;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ConflictError(`Email already exists: ${input.email}`);
    }
    throw error;
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}
