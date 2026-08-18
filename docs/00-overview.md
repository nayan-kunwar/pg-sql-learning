# Overview

This repository is a working lab for PostgreSQL as a distributed system.

We start with one primary and a small store schema (`users`, `products`, `orders`). Each later phase adds a real mechanism: WAL, streaming replicas, partitioning, then application-level shards.

## Why this shape

A store schema is enough to force:

- uniqueness (email, SKU)
- foreign keys
- a multi-statement transaction (place order + decrement stock)
- later: colocate `orders` with `users` on the same shard

We use `pg` and Docker Compose so PostgreSQL configuration stays visible. No ORM, no HA operator, no Citus until the fundamentals are implemented by hand.

## Current phase

**Phase 1 — PostgreSQL fundamentals**

- Docker service `primary` on host port 5433 (container 5432)
- Connection pool in `src/db/pool.ts`
- Schema in `sql/schema/001_init.sql`
- Seed in `sql/seed/001_seed.sql`
- HTTP CRUD in `src/server.ts`
- Order placement wraps stock updates in `BEGIN` / `COMMIT` / `ROLLBACK`

## Layout

```text
docker-compose.yml     # currently: primary only
sql/schema             # DDL
sql/seed               # idempotent seed
src/db                 # pool, query helpers, migrate/seed
src/repositories       # SQL for users/products/orders
src/server.ts          # HTTP API
scripts/setup          # start/stop helpers
scripts/testing        # phase checks
docs/                  # concept notes, journal, glossary
experiments/           # ad-hoc SQL and failure scripts
```

## How to study

1. Run the stack (`bash scripts/setup/up.sh` then `npm start`).
2. Hit the API or run `npm run test:phase1`.
3. Read the matching `docs/0N-*.md` file.
4. Break something (wrong stock, unique email) and watch the database refuse or roll back.
