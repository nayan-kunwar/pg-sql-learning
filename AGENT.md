# PostgreSQL Replication & Sharding — Hands-On Learning Project

## Role

Act as my **senior backend engineer, PostgreSQL expert, system-design mentor, and coding agent**.

I want to learn PostgreSQL **replication, partitioning, and sharding through implementation**, not through theory alone.

You will build a complete local learning project with me while maintaining detailed documentation of everything implemented and learned.

The project should be production-oriented where appropriate, but the primary goal is **learning the underlying concepts by building and breaking the system ourselves**.

---

# Important Rules

## 1. Do not ask me unnecessary questions

Do not stop and ask me what technology, architecture, folder structure, or implementation approach to choose.

Make reasonable engineering decisions yourself and proceed.

If there are multiple valid approaches, choose one, implement it, and document why it was chosen.

Only stop if there is a genuinely blocking issue that cannot reasonably be resolved.

---

## 2. Learn through implementation

For every major concept:

1. Explain the concept briefly.
2. Implement it.
3. Run it.
4. Test it.
5. Intentionally break it where useful.
6. Observe the behavior.
7. Explain what happened.
8. Document the lesson.

Do not give me a large amount of theory before implementation.

Use the implementation to teach the theory.

---

# Main Learning Objectives

By the end of this project I should understand and have implemented:

* PostgreSQL primary/standby architecture
* PostgreSQL WAL
* Streaming replication
* Physical replication
* Synchronous vs asynchronous replication
* Replication lag
* Read replicas
* Read/write splitting
* Connection pooling
* Replica failure
* Primary failure
* Failover
* Promoting a standby
* PostgreSQL partitioning
* Partition pruning
* Range partitioning
* Hash partitioning
* Application-level sharding
* Hash-based sharding
* Shard keys
* Routing requests to shards
* Cross-shard queries
* Distributed transactions and their challenges
* Rebalancing shards
* Hot shards
* Sharding limitations
* Sharding + replication
* High availability architecture
* Trade-offs between replication, partitioning, and sharding

---

# Technology

Use:

* PostgreSQL
* Docker
* Docker Compose
* Node.js
* TypeScript
* PostgreSQL Node.js driver (`pg`)
* Redis only if it becomes useful later
* Bash/PowerShell scripts where useful

Do not introduce unnecessary frameworks.

The Node.js application should remain relatively small so that the focus stays on PostgreSQL architecture.

---

# Project Structure

Create a clean monorepo-style structure similar to:

```text
postgres-distributed-learning/
│
├── README.md
│
├── docker/
│   ├── primary/
│   ├── replica-1/
│   └── replica-2/
│
├── docker-compose.yml
│
├── scripts/
│   ├── setup/
│   ├── replication/
│   ├── failover/
│   ├── sharding/
│   └── testing/
│
├── src/
│   ├── config/
│   ├── db/
│   ├── repositories/
│   ├── services/
│   ├── sharding/
│   └── server.ts
│
├── sql/
│   ├── schema/
│   ├── seed/
│   ├── partitioning/
│   └── sharding/
│
├── docs/
│   ├── 00-overview.md
│   ├── 01-postgresql-basics.md
│   ├── 02-wal.md
│   ├── 03-streaming-replication.md
│   ├── 04-read-replicas.md
│   ├── 05-replication-lag.md
│   ├── 06-failover.md
│   ├── 07-partitioning.md
│   ├── 08-sharding.md
│   ├── 09-cross-shard-queries.md
│   ├── 10-sharding-and-replication.md
│   ├── 11-performance.md
│   ├── 12-production-considerations.md
│   └── glossary.md
│
└── experiments/
    ├── replication/
    ├── partitioning/
    ├── sharding/
    └── failures/
```

Adjust the structure if a better structure is discovered during implementation, but keep it organized.

---

# Phase 1 — PostgreSQL Fundamentals

First create a small Node.js + TypeScript application.

Create a basic database:

```text
users
orders
products
```

Implement:

* PostgreSQL connection
* Connection pool
* migrations/schema setup
* seed data
* basic CRUD
* transactions

Document:

* database
* schema
* table
* index
* transaction
* connection
* connection pool

Keep this phase simple.

The goal is to establish a baseline before introducing distributed PostgreSQL.

---

# Phase 2 — Understand WAL

Before implementing replication, investigate PostgreSQL WAL.

Create experiments that demonstrate:

* WAL generation
* WAL location
* WAL records
* checkpoints
* WAL files
* how WAL relates to durability
* how replication uses WAL

Use PostgreSQL commands and SQL where possible.

Document:

```text
What is WAL?
Why does PostgreSQL use WAL?
What happens during INSERT?
What happens during UPDATE?
How does WAL help crash recovery?
How does WAL enable replication?
```

Include useful commands and their outputs/examples in the documentation.

---

# Phase 3 — PostgreSQL Streaming Replication

Create:

```text
Primary
Replica 1
Replica 2
```

using Docker Compose.

Architecture:

```text
                 Node.js App
                     |
                     v
                  Primary
                 PostgreSQL
                  /      \
                WAL      WAL
                /          \
               v            v
          Replica 1      Replica 2
          PostgreSQL     PostgreSQL
```

Configure real PostgreSQL streaming replication.

Do NOT fake replication by copying data manually.

The replicas must actually receive changes from the primary.

Implement:

* replication user
* replication permissions
* WAL configuration
* replication slots if appropriate
* standby configuration
* Docker networking
* startup ordering
* health checks

Verify replication using PostgreSQL's replication monitoring views.

Document all important configuration parameters and explain what each one does.

---

# Phase 4 — Prove Replication Works

Create experiments.

Example:

```sql
INSERT INTO users (...);
```

Then verify the record exists on the replica.

Test:

```text
Primary INSERT
        ↓
WAL
        ↓
Replica
        ↓
SELECT
```

Measure replication lag where possible.

Create a script that:

1. Inserts data into primary.
2. Waits/checks for replication.
3. Queries replica.
4. Reports whether replication succeeded.

Document the experiment.

---

# Phase 5 — Read/Write Splitting

Modify the Node.js application to support:

```text
WRITE → Primary

READ → Replica
```

Create separate PostgreSQL pools:

```text
primaryPool
replicaPool
```

Implement a database abstraction such as:

```text
write query
read query
transaction
```

The application should understand that:

* writes must go to primary
* normal reads can go to replicas
* read-after-write consistency may require reading from primary

Demonstrate the problem of replication lag.

For example:

```text
POST /users
      ↓
Primary

Immediately:
GET /users/:id
      ↓
Replica

Potentially:
record not found yet
```

Explain why this happens.

Then implement a reasonable strategy for cases where strong read-after-write consistency is required.

Document the trade-off.

---

# Phase 6 — Replication Failure

Intentionally stop a replica.

For example:

```bash
docker stop replica-1
```

Observe:

* application behavior
* primary behavior
* replication state
* replica recovery

Restart the replica and verify it catches up.

Then investigate replication lag.

Document:

```text
What happens when a replica goes down?
Does the primary stop?
What happens to WAL?
What happens when the replica comes back?
How does it catch up?
```

---

# Phase 7 — Primary Failure and Failover

Intentionally stop the primary.

Study what happens.

Then promote a replica.

Demonstrate:

```text
Primary
   X
   |
   v
Replica promoted
   |
   v
New Primary
```

Document:

* failover
* promotion
* recovery
* split-brain
* why automatic failover is difficult
* why production systems use orchestration tools

Do NOT pretend that manually promoting a replica is equivalent to production-grade HA.

Clearly distinguish:

```text
Learning setup
vs
Production HA
```

---

# Phase 8 — Synchronous vs Asynchronous Replication

Investigate both.

Demonstrate:

```text
Asynchronous:

Primary
   |
   | write acknowledged
   v
Client

Replica receives later
```

versus:

```text
Synchronous:

Primary
   |
   v
Replica confirms
   |
   v
Client receives acknowledgement
```

Explain:

* latency
* durability
* availability
* consistency
* failure behavior

Document when each approach makes sense.

---

# Phase 9 — PostgreSQL Partitioning

Now move to partitioning.

Create a large table such as:

```text
events
```

with:

```text
id
user_id
event_type
created_at
payload
```

Implement:

### Range partitioning

Example:

```text
events
├── events_2025
├── events_2026
└── events_2027
```

Then implement:

### Hash partitioning

Example:

```text
events
├── events_0
├── events_1
├── events_2
└── events_3
```

Demonstrate:

* partition creation
* inserting data
* querying data
* partition pruning
* indexes on partitions
* adding/removing partitions

Explain the difference between:

```text
Partitioning
vs
Sharding
```

very clearly.

---

# Phase 10 — Application-Level Sharding

Now implement actual sharding.

Create:

```text
Shard 1 → PostgreSQL
Shard 2 → PostgreSQL
Shard 3 → PostgreSQL
```

Each shard should be an independent PostgreSQL instance.

Use Docker Compose.

Architecture:

```text
                    Node.js
                       |
                 Shard Router
                       |
          ┌────────────┼────────────┐
          ▼            ▼            ▼
       Shard 1      Shard 2      Shard 3
      PostgreSQL   PostgreSQL   PostgreSQL
```

Choose:

```text
user_id
```

as the shard key.

Implement a deterministic routing strategy.

For example:

```text
hash(user_id) % numberOfShards
```

Create a TypeScript shard router.

Example conceptual API:

```ts
getShardForUser(userId)
```

The router should determine which PostgreSQL instance owns a user's data.

---

# Phase 11 — Build a Real Sharded Application

Modify the application so that:

```text
POST /users
```

routes the user to the correct shard.

Similarly:

```text
GET /users/:id
GET /users/:id/orders
POST /orders
```

should route to the correct shard.

Make `orders` colocated with the user's shard.

Document why this is useful.

For example:

```text
User 101 → Shard 1

User 101's orders → Shard 1
```

This makes:

```sql
JOIN users
JOIN orders
```

possible within a shard.

Explain why choosing a good shard key is extremely important.

---

# Phase 12 — Cross-Shard Queries

Now deliberately create a query that requires multiple shards.

For example:

```text
Get total number of orders across all users.
```

The application should:

```text
Query Shard 1
Query Shard 2
Query Shard 3
      ↓
Aggregate results
```

Implement this.

Then document:

* why cross-shard queries are expensive
* network cost
* aggregation
* distributed query challenges
* why data modeling matters in a sharded system

---

# Phase 13 — Distributed Transactions

Investigate what happens when one business operation touches multiple shards.

Create an experiment.

Example:

```text
Transfer money:

Account A → Shard 1
Account B → Shard 2
```

Explain why a normal PostgreSQL transaction cannot simply span independent PostgreSQL servers in the same way as a local transaction.

Study:

* distributed transactions
* two-phase commit
* saga pattern
* eventual consistency

Do not over-engineer the implementation.

The purpose is to understand the problem and trade-offs.

---

# Phase 14 — Shard Failure

Stop one shard.

Observe:

```text
Shard 1 ❌
Shard 2 ✅
Shard 3 ✅
```

Determine:

* which users are affected
* what requests fail
* whether the whole application fails
* how partial availability works

Document the result.

---

# Phase 15 — Sharding + Replication

Now combine both concepts.

Architecture:

```text
                         Application
                              |
                       Shard Router
                              |
            ┌─────────────────┼─────────────────┐
            │                 │                 │
            ▼                 ▼                 ▼

        Shard 1           Shard 2           Shard 3
        Primary           Primary           Primary
           │                 │                 │
        ┌──┴──┐           ┌──┴──┐           ┌──┴──┐
        ▼     ▼           ▼     ▼           ▼     ▼
       R1     R2          R1     R2          R1     R2
```

Implement this as far as practical locally.

The key concept must be clear:

```text
Sharding = where the data lives

Replication = how many copies of that data exist
```

---

# Phase 16 — Rebalancing

Investigate what happens when:

```text
Shard 1 → 70%
Shard 2 → 20%
Shard 3 → 10%
```

Create a theoretical and, if practical, small implementation experiment for rebalancing.

Study:

* shard migration
* consistent hashing
* virtual shards
* hot shards
* changing shard counts
* data movement

Document why naive:

```text
hash(user_id) % N
```

creates problems when `N` changes.

---

# Phase 17 — Performance Experiments

Create simple benchmarks.

Compare:

```text
Single PostgreSQL
vs
Primary + replicas
vs
Sharded PostgreSQL
vs
Sharded + replicated PostgreSQL
```

Measure where practical:

* latency
* throughput
* read performance
* write performance
* replication lag
* cross-shard query time

Do not fabricate benchmark results.

If a measurement cannot be reliably performed, clearly state that.

---

# Phase 18 — Production Architecture

Create a final architecture document.

Discuss what a real production environment might use around PostgreSQL:

* connection pooling
* PgBouncer
* load balancing
* health checks
* failover automation
* monitoring
* backups
* WAL archiving
* point-in-time recovery
* observability
* replication monitoring
* disaster recovery

Also investigate real-world PostgreSQL HA/distributed tooling where relevant.

Clearly distinguish:

```text
What PostgreSQL provides natively
What we implemented ourselves
What production infrastructure normally provides
```

---

# Documentation Requirements

Documentation is a first-class part of this project.

After completing each major phase, update the appropriate document.

Do NOT wait until the end to write documentation.

Every concept document should contain:

## 1. Definition

Explain the concept in simple language.

## 2. Why it exists

Explain the engineering problem it solves.

## 3. Architecture

Include ASCII diagrams where useful.

Example:

```text
Primary
   |
   | WAL
   v
Replica
```

## 4. Implementation

Show the important configuration, SQL, commands, and TypeScript code.

## 5. Experiment

Explain what was tested.

## 6. Result

Explain what actually happened.

## 7. Failure scenario

Explain what happens when something breaks.

## 8. Trade-offs

Explain advantages and disadvantages.

## 9. Interview notes

Add concise points that would be useful for a backend/system-design interview.

## 10. Things I learned

Maintain a section containing the practical lessons learned.

---

# Maintain a Learning Journal

Create:

```text
docs/learning-journal.md
```

After every significant implementation, append:

```markdown
## YYYY-MM-DD — Topic

### What I implemented

...

### What I observed

...

### What I learned

...

### Important commands

...

### Important concepts

...

### Mistakes / problems

...

### Interview takeaway

...
```

This journal should become my personal PostgreSQL distributed-systems reference.

---

# Maintain a Glossary

Create:

```text
docs/glossary.md
```

Maintain definitions for terms such as:

* WAL
* LSN
* Streaming Replication
* Physical Replication
* Logical Replication
* Primary
* Standby
* Replica
* Replication Slot
* Replication Lag
* Synchronous Replication
* Asynchronous Replication
* Failover
* Switchover
* Promotion
* Partition
* Partition Pruning
* Shard
* Shard Key
* Shard Router
* Cross-Shard Query
* Rebalancing
* Hot Shard
* Distributed Transaction
* Two-Phase Commit
* Eventual Consistency
* Connection Pool
* PgBouncer

Keep definitions concise but technically accurate.

---

# Maintain an Experiment Index

Create:

```text
docs/experiments.md
```

Track every experiment.

Example:

```markdown
| Experiment | Concept | Status | Result |
|------------|---------|--------|--------|
| Stop replica | Replication | Done | Primary continued |
| Promote replica | Failover | Done | Replica became primary |
| Query during lag | Consistency | Done | Stale read observed |
| Cross-shard aggregation | Sharding | Done | Application aggregated results |
```

---

# Code Quality Requirements

Use:

* TypeScript strict mode
* environment variables
* clean error handling
* graceful shutdown
* connection pool management
* structured logging where useful
* meaningful naming
* small focused functions
* minimal abstraction
* Docker health checks
* reproducible setup

Do not create unnecessary enterprise-level abstractions.

The code should remain understandable to someone learning distributed databases.

---

# Testing Requirements

Create tests/experiments for:

* primary writes
* replica reads
* replication verification
* replication lag
* replica failure
* primary failure
* failover
* shard routing
* shard failure
* cross-shard queries
* partition pruning
* sharding + replication

Every major feature should have a reproducible way to test it.

---

# README Requirements

The root README must contain:

1. Project purpose
2. Architecture
3. Technologies
4. Prerequisites
5. Setup instructions
6. How to start the system
7. How to stop the system
8. How to run experiments
9. How replication works
10. How sharding works
11. How partitioning works
12. Failure scenarios
13. Documentation index
14. Learning roadmap
15. Final architecture

Someone cloning the repository should be able to understand and run the project without asking me questions.

---

# Important Learning Constraint

Do not hide important PostgreSQL concepts behind libraries.

For example, when implementing replication:

Do not simply say:

```text
"Use library X for replication."
```

Instead, expose the underlying PostgreSQL mechanisms:

```text
WAL
Replication
Standby
Primary
LSN
Replication slots
```

Similarly, when implementing sharding, first implement the routing logic ourselves so I understand how sharding actually works.

Only after understanding the fundamentals should you introduce tools/extensions that automate these problems.

---

# Final Deliverables

At the end, the repository should contain:

* Working PostgreSQL replication setup
* Working read replicas
* Read/write routing
* Replication failure experiments
* Failover experiment
* PostgreSQL partitioning examples
* Application-level sharding
* Shard routing
* Cross-shard query implementation
* Shard failure experiment
* Sharding + replication architecture
* Performance experiments
* Complete documentation
* Learning journal
* Glossary
* Experiment index
* Final architecture diagram
* Interview notes

---

# Final Review

After completing the project, create:

```text
docs/final-review.md
```

Answer:

1. What is PostgreSQL replication?
2. How does WAL enable replication?
3. What is streaming replication?
4. What is replication lag?
5. Synchronous vs asynchronous replication?
6. What happens when a replica fails?
7. What happens when the primary fails?
8. What is failover?
9. What is PostgreSQL partitioning?
10. Partitioning vs sharding?
11. What is a shard key?
12. How does application-level sharding work?
13. What makes a good shard key?
14. What is a cross-shard query?
15. Why are distributed transactions difficult?
16. What is shard rebalancing?
17. What is a hot shard?
18. How do replication and sharding work together?
19. When should we NOT shard?
20. What would a production PostgreSQL distributed architecture look like?

Do not just provide theoretical answers.

Reference the experiments and implementation from this project wherever possible.

---

# Execution Strategy

Work incrementally.

For each phase:

```text
PLAN
 ↓
IMPLEMENT
 ↓
RUN
 ↓
TEST
 ↓
BREAK IT
 ↓
OBSERVE
 ↓
EXPLAIN
 ↓
DOCUMENT
 ↓
MOVE TO NEXT PHASE
```

Keep the repository working after every phase.

Before moving to the next phase, verify that the current phase works.

If something fails, debug it instead of bypassing the problem.

The ultimate goal is not merely to have a working repository.

The goal is that after completing this project, I can confidently explain and implement PostgreSQL replication, partitioning, and sharding in a real backend/system-design scenario.
