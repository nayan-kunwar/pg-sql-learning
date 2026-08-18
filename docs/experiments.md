# Experiment index

| Experiment | Concept | Status | Result |
|------------|---------|--------|--------|
| Phase 1 API CRUD + unique email | Constraints | Done | Duplicate email → HTTP 409 / SQLSTATE 23505 |
| Place order decrements stock | Transaction | Done | `products.stock` reduced by quantity |
| Oversized order | Rollback | Done | HTTP 400; stock unchanged |
| `/health` with Postgres up | Connection | Done | `{ ok: true, database: "up" }` |
| Stop replica | Replication | Planned | — |
| Promote replica | Failover | Planned | — |
| Query during lag | Consistency | Planned | — |
| Partition pruning | Partitioning | Planned | — |
| Cross-shard aggregation | Sharding | Planned | — |
| Stop one shard | Partial availability | Planned | — |

Reproduce Phase 1:

```bash
bash scripts/setup/up.sh
npm start          # other terminal
npm run test:phase1
```
