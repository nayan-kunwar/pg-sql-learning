# Glossary

Definitions are short and will grow as phases land. Terms not yet implemented in the lab are still defined so later docs have a shared vocabulary.

**WAL (Write-Ahead Log)** — Append-only log of changes. PostgreSQL writes WAL before it considers a transaction durable. Crash recovery and physical replication both replay WAL.

**LSN (Log Sequence Number)** — Byte position in the WAL stream. Used to describe how far a replica has replayed (`replay_lsn`) versus how far the primary has written (`sent_lsn`).

**Streaming replication** — A standby connects to the primary and continuously receives WAL records over the network.

**Physical replication** — Replica is a byte-oriented copy of the primary cluster (same system identifiers, same on-disk layout). Streaming replication in this project is physical.

**Logical replication** — Replica applies row-level change records (publications/subscriptions). Different from our Phase 3 physical standbys.

**Primary** — Writable PostgreSQL instance. In Compose: service `primary`.

**Standby / replica** — Read-only copy that replays WAL. Not running in Phase 1.

**Replication slot** — Server-side bookmark that prevents the primary from recycling WAL the replica has not yet received.

**Replication lag** — Delay between a commit on the primary and the same change becoming visible on a replica.

**Synchronous replication** — Primary waits for a standby to confirm WAL flush (or apply, depending on `synchronous_commit`) before acknowledging the client.

**Asynchronous replication** — Primary acknowledges the client after local durability; replicas catch up later.

**Failover** — Promoting a standby because the primary is gone.

**Switchover** — Planned role reversal (primary becomes standby, standby becomes primary).

**Promotion** — `pg_promote` / trigger file: a standby becomes a writable primary.

**Partition** — A physical table that is a piece of a parent table (declarative partitioning). Same instance, same database.

**Partition pruning** — Planner skips partitions that cannot contain matching rows.

**Shard** — Independent database instance that holds a subset of rows. Not the same as a partition.

**Shard key** — Column used to decide which shard owns a row (this project: `user_id`).

**Shard router** — Application code that maps a shard key to a pool/connection.

**Cross-shard query** — Query that must talk to more than one shard and aggregate in the app.

**Rebalancing** — Moving rows between shards after load or shard-count changes.

**Hot shard** — One shard receives disproportionate traffic or data.

**Distributed transaction** — Atomicity across more than one independent database. PostgreSQL’s `BEGIN` does not span two servers.

**Two-phase commit (2PC)** — Prepare then commit on each participant. High latency; failure modes are messy.

**Eventual consistency** — Replicas or shards converge later; reads may be stale.

**Connection** — Session between client and a PostgreSQL backend.

**Connection pool** — Set of reused connections (`pg.Pool` here).

**PgBouncer** — Dedicated pooler in front of PostgreSQL. Not used in Phase 1; relevant for production connection counts.

**Database** — Named catalog inside a cluster (`store`).

**Schema** — Namespace inside a database (`public`).

**Table** — Relation storing rows.

**Index** — Secondary structure for lookups and uniqueness.

**Transaction** — Atomic unit of work (`BEGIN`/`COMMIT`/`ROLLBACK`).
