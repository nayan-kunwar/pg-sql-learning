# PostgreSQL Distributed Learning

Hands-on project for learning PostgreSQL **replication**, **partitioning**, and **sharding** by building a small store API and then stretching it across multiple PostgreSQL processes.

This is a learning system. Configuration is explicit. Replication and sharding are implemented with PostgreSQL itself and application routing, not hidden behind an orchestration library.

## 1. Project purpose

Understand, implement, break, and document:

- WAL and crash recovery
- Streaming (physical) replication
- Read/write splitting and replication lag
- Failover and promotion
- Table partitioning
- Application-level hashing/sharding
- Cross-shard queries and distributed-transaction trade-offs

Phase 1 is complete: a single primary PostgreSQL instance plus a TypeScript CRUD API with real transactions. The container is published on **host port 5433** so it does not collide with a local PostgreSQL on 5432.

## 2. Architecture (current: Phase 1)

```text
  HTTP client
       |
       v
  Node.js (src/server.ts)
       |
       |  pg Pool
       v
  PostgreSQL primary
  (users, products, orders)
```

Later phases add replicas, then independent shards, then shard + replica trees.

## 3. Technologies

- PostgreSQL 16 (Docker)
- Docker Compose
- Node.js 20+ / TypeScript (strict)
- `pg` driver (no ORM)
- Node `http` (no web framework)

## 4. Prerequisites

- Docker Desktop (or Docker Engine + Compose)
- Node.js 20 or newer
- npm

## 5. Setup instructions

```bash
cp .env.example .env   # already present for local learning
npm install
bash scripts/setup/up.sh
```

`up.sh` starts the `primary` container, waits until it is healthy, then applies `sql/schema` and `sql/seed`.

Manual equivalent:

```bash
docker compose up -d
npm run setup
```

## 6. How to start the system

```bash
npm start
```

The API listens on `http://127.0.0.1:3000` (see `PORT` in `.env`).

Useful endpoints:

| Method | Path | Notes |
|--------|------|--------|
| GET | `/health` | `SELECT 1` against PostgreSQL |
| GET/POST | `/users` | list / create |
| GET | `/users/:id` | |
| GET/POST | `/products` | list / create |
| GET | `/products/:id` | |
| GET/POST | `/orders` | list / create (transaction: stock + order) |
| GET | `/orders/:id` | order plus line items |

Create an order:

```bash
curl -s http://127.0.0.1:3000/users
curl -s http://127.0.0.1:3000/products
curl -s -X POST http://127.0.0.1:3000/orders \
  -H "content-type: application/json" \
  -d '{"userId":"1","items":[{"productId":"1","quantity":2}]}'
```

## 7. How to stop the system

```bash
# stop the API with Ctrl+C (closes the pool)
bash scripts/setup/down.sh   # docker compose down
```

Data lives in the `primary_data` Docker volume. Remove it only if you want a clean database:

```bash
docker compose down -v
```

## 8. How to run experiments

Phase 1 API checks (server must be running):

```bash
npm run test:phase1
```

SQL experiments live under `experiments/` and are indexed in [docs/experiments.md](docs/experiments.md).

## 9. How replication works

Not implemented yet. Phase 3 will stream WAL from `primary` to `replica-1` and `replica-2`. See the roadmap below.

## 10. How sharding works

Not implemented yet. Phase 10 will route by `hash(user_id) % shardCount`.

## 11. How partitioning works

Not implemented yet. Phase 9 will partition an `events` table by range and by hash.

## 12. Failure scenarios

Phase 1 failure covered in code:

- Unique constraint on `users.email` / `products.sku` → HTTP 409
- Insufficient stock during `POST /orders` → transaction **ROLLBACK**, stock unchanged, HTTP 400
- Database down → `/health` fails and queries error

Replica/primary/shard failures are later phases.

## 13. Documentation index

| Document | Status |
|----------|--------|
| [docs/00-overview.md](docs/00-overview.md) | Done |
| [docs/01-postgresql-basics.md](docs/01-postgresql-basics.md) | Done |
| [docs/02-wal.md](docs/02-wal.md) | Planned |
| [docs/03-streaming-replication.md](docs/03-streaming-replication.md) | Planned |
| [docs/04-read-replicas.md](docs/04-read-replicas.md) | Planned |
| [docs/05-replication-lag.md](docs/05-replication-lag.md) | Planned |
| [docs/06-failover.md](docs/06-failover.md) | Planned |
| [docs/07-partitioning.md](docs/07-partitioning.md) | Planned |
| [docs/08-sharding.md](docs/08-sharding.md) | Planned |
| [docs/09-cross-shard-queries.md](docs/09-cross-shard-queries.md) | Planned |
| [docs/10-sharding-and-replication.md](docs/10-sharding-and-replication.md) | Planned |
| [docs/11-performance.md](docs/11-performance.md) | Planned |
| [docs/12-production-considerations.md](docs/12-production-considerations.md) | Planned |
| [docs/glossary.md](docs/glossary.md) | Started |
| [docs/learning-journal.md](docs/learning-journal.md) | Started |
| [docs/experiments.md](docs/experiments.md) | Started |

## 14. Learning roadmap

1. **Phase 1** — single-node baseline (this commit of the project)
2. Phase 2 — WAL, LSN, checkpoints
3. Phase 3–8 — streaming replication, R/W split, lag, failures, sync vs async
4. Phase 9 — partitioning
5. Phase 10–16 — sharding, cross-shard, distributed tx, rebalancing
6. Phase 17–18 — benchmarks and production architecture

## 15. Final architecture

Target (not running yet):

```text
                         Application
                              |
                       Shard Router
                              |
            ┌─────────────────┼─────────────────┐
            │                 │                 │
        Shard 1           Shard 2           Shard 3
        Primary           Primary           Primary
           │                 │                 │
        replicas          replicas          replicas
```

Sharding decides **where** a row lives. Replication decides **how many copies** of that shard exist.
