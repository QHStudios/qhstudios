---
title: Atlas
summary: A schema-aware data platform that keeps analytics honest as the underlying models change.
year: 2025
date: 2025-06-18
status: live
role: Design, architecture and implementation
stack:
  - TypeScript
  - Rust
  - PostgreSQL
  - ClickHouse
tags:
  - Data platform
  - Infrastructure
contributors:
  - magnus
  - rasmus
links:
  - label: Live site
    href: https://example.com
  - label: Repository
    href: https://github.com/
featured: true
weight: 1
---

<!-- PLACEHOLDER — replace with the real project write-up. -->

## The problem

Analytics stacks rot quietly. A column changes meaning, a join gets a new edge
case, and the dashboard everyone trusts keeps rendering a number that is no
longer the number anyone meant. Nothing errors. The graph just drifts.

We wanted a platform where the schema is the contract, and where breaking that
contract fails loudly at the point of change rather than silently in a board
deck three weeks later.

## What we built

Atlas sits between the operational database and the warehouse. Every derived
table is declared alongside the assumptions it makes about its inputs, and those
assumptions are checked continuously rather than at authoring time.

- **Declarative lineage.** Every model states its inputs; the graph is derived,
  not maintained by hand.
- **Assumption tests.** Nullability, cardinality and range constraints run on
  every sync, not just in CI.
- **Typed egress.** Downstream consumers generate clients from the same schema,
  so a breaking change is a compile error rather than a runtime surprise.

## Architecture

The ingestion path is Rust for throughput; everything a human touches is
TypeScript, because the iteration speed matters more than the microseconds
there. Postgres holds operational state, ClickHouse holds the analytical tables,
and the boundary between them is one well-defined replication process rather
than a scattering of jobs.

```ts
// A model declares its inputs and the assumptions it makes about them.
export const dailyActiveUsers = model({
  inputs: [events],
  assumes: [
    notNull(events.userId),
    monotonic(events.occurredAt),
  ],
  query: sql`
    select date_trunc('day', occurred_at) as day,
           count(distinct user_id)        as users
    from events
    group by 1
  `,
})
```

## What we learned

Making the assumptions explicit was more valuable than any single check we
wrote. Most of the bugs Atlas caught in its first months were not violations of
sophisticated invariants — they were places where two teams had quietly disagreed
about what a column meant, and nobody had written it down.

The cost is real: declaring assumptions is work, and it front-loads effort onto
the person adding a model. We think that trade is correct for data that people
make decisions on, and wrong for exploratory work. Atlas now supports both modes.
