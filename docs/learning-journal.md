# Learning journal

## 2026-08-18 — Phase 1: single-node store baseline

### What I implemented

- Docker Compose service `primary` (PostgreSQL 16) with a health check and named volume.
- TypeScript HTTP API (`users`, `products`, `orders`) using `pg.Pool`.
- Schema + seed SQL, migrate/seed scripts.
- Order placement as a real transaction: lock product rows, decrement stock, insert order + items, commit or roll back.

### What I observed

- Seed users/products appear after `npm run setup`.
- Duplicate email maps to PostgreSQL `23505` and HTTP 409.
- A successful order reduces `products.stock`.
- An order that exceeds stock fails and leaves stock unchanged.

### What I learned

- Connection pooling is an application concern; PostgreSQL still sees ordinary backends.
- Constraints belong in DDL even if the API also validates.
- `FOR UPDATE` is the difference between “looks transactional” and actually serializing stock updates.

### Important commands

```bash
docker compose up -d
npm run setup
npm start
npm run test:phase1
docker compose exec primary psql -U app -d store -c '\dt'
```

### Important concepts

Database, schema, table, index, transaction, connection, connection pool, `BEGIN`/`COMMIT`/`ROLLBACK`, `SELECT ... FOR UPDATE`.

### Mistakes / problems

- Applying SQL before the container is healthy races with Postgres startup. `scripts/setup/up.sh` waits on the health status.
- Host port 5432 was already a different PostgreSQL (password auth failed for user `app`). Published the lab primary on **5433**.
- `bigint` ids from `pg` are strings in Node; treating them as numbers would silently break equality checks.

### Interview takeaway

Be able to draw: client → pool → backend → WAL (next phase) → tables. Be able to explain why inventory needs a transaction plus row locks, not just “we used an ORM.”
