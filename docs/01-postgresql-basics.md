# 01 — PostgreSQL fundamentals (Phase 1)

## 1. Definition

PostgreSQL is a relational database: data lives in **tables**, tables live in a **database**, and a client talks to the server over a **connection**. A **transaction** groups several statements so they all succeed or all fail. A **connection pool** reuses a small set of connections instead of opening a new one per HTTP request.

## 2. Why it exists

Disk is slow and concurrent writers conflict. PostgreSQL gives:

- durable, consistent writes
- concurrent readers/writers with MVCC
- constraints (UNIQUE, FOREIGN KEY, CHECK) enforced in one place

The Node app is a thin client. Integrity belongs in SQL.

## 3. Architecture

```text
Browser / curl
      |
      v
Node HTTP server  (one process)
      |
      |  Pool (max 10 clients)
      |
      +-- client 1 --+
      +-- client 2 --+---->  PostgreSQL primary host:5433
      +-- client N --+           database: store
                                 tables: users, products, orders, order_items
```

One Docker service, one data volume (`primary_data`). Replicas come later.

## 4. Implementation

### Database vs schema vs table

| Term | In this project |
|------|-----------------|
| Cluster / instance | the `primary` container |
| Database | `store` (`POSTGRES_DB`) |
| Schema | default `public` |
| Table | `users`, `products`, `orders`, `order_items` |

### Connection

`src/db/pool.ts` creates a `pg.Pool` from env vars. Each `query()` borrows a client, runs SQL, then returns the client to the pool.

### Index

```sql
CREATE INDEX IF NOT EXISTS users_email_idx ON users (email);
CREATE INDEX IF NOT EXISTS orders_user_id_idx ON orders (user_id);
```

`email` and `sku` also have UNIQUE constraints, which PostgreSQL implements with unique indexes. Extra indexes on `orders.user_id` and `orders.created_at` exist for lookups we will use when sharding by `user_id`.

### Transaction (place order)

`src/repositories/orders.ts`:

```text
BEGIN
  lock product rows (SELECT ... FOR UPDATE)
  reject if stock < quantity
  UPDATE products SET stock = stock - qty
  INSERT orders
  INSERT order_items
COMMIT
-- or ROLLBACK on any error
```

`FOR UPDATE` is required. Without it, two concurrent orders can both read stock=1 and both commit.

## 5. Experiment

1. Start Postgres and apply schema/seed (`bash scripts/setup/up.sh`).
2. Start API (`npm start`).
3. Run `npm run test:phase1`.
4. Manually: create an order, then try an order with quantity 10000 and confirm stock did not change.

## 6. Result

Observed when the stack is up:

- Seeded three users and three products.
- `POST /users` with a duplicate email returns 409 (`unique_violation` 23505).
- `POST /orders` decrements `products.stock` by the ordered quantity.
- An oversized order returns 400 and **does not** change stock (rollback).

## 7. Failure scenario

| Failure | What happens |
|---------|----------------|
| Postgres container stopped | `/health` and queries fail; pool connection timeout after `PGPOOL_CONNECTION_TIMEOUT_MS` |
| Duplicate email/SKU | constraint error mapped to HTTP 409 |
| Bad stock | validation error, `ROLLBACK` |
| Client crash mid-transaction | PostgreSQL aborts the transaction when the connection dies; partial order is not visible |

## 8. Trade-offs

**Pool size.** Too small: requests wait for a free client. Too large: PostgreSQL spends RAM and CPU on idle backends (`max_connections` on the server is the hard cap). Phase 1 uses `max: 10` for a laptop lab.

**Transactions on the app vs in SQL.** We keep the transaction in TypeScript around several queries so the control flow is obvious. A stored procedure would be faster and harder to accidentally split; we stay in the app for learning.

**No ORM.** SQL is visible. Migrations are files, not a hidden DSL.

## 9. Interview notes

- A **connection** is a backend process (roughly) on the server; pooling exists because backends are expensive.
- **ACID transaction**: all statements share a snapshot and commit atomically.
- `SELECT ... FOR UPDATE` prevents lost updates on inventory.
- UNIQUE + FK + CHECK mean the database, not the API, is the last line of defense.
- BIGSERIAL/`bigint` ids arrive in `node-pg` as **strings** unless you parse them; the API treats ids as strings.

## 10. Things I learned

- `pg.Pool` idle errors must be handled (`pool.on("error")`); otherwise a server restart can crash the Node process.
- `ON CONFLICT DO NOTHING` makes seed scripts re-runnable.
- Health checks in Compose (`pg_isready`) matter: applying SQL before Postgres accepts connections is a common setup flake.
- Rollback is not optional documentation — the oversized-order test is the proof.
