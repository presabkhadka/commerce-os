# Architecture

Commerce OS is a **modular monolith** with independently scalable worker processes, written in
TypeScript. The full specification lives in the
[project blueprint](docs/commerce-os-project-blueprint.md) (§3 architecture, §5 connector platform,
§7 sync engine, §9 data model). Decisions are recorded in [`docs/adr/`](docs/adr/).

## Current state (Phase 0, Sprint 0.1)

Only the repository foundation exists:

- pnpm workspace with strict TypeScript, ESLint, Prettier and Vitest ([ADR-0001](docs/adr/0001-repository-tooling.md)).
- `@commerce-os/config` — environment schema and fail-fast loader.

## Planned runtime processes

| Process | Responsibility                                                | Arrives      |
| ------- | ------------------------------------------------------------- | ------------ |
| API     | REST endpoints, auth, tenant context, sync commands, webhooks | Sprint 1.1   |
| Worker  | Sync jobs, pagination, checkpoints, raw persistence           | Sprint 1.1/4 |
| CLI     | Developer and operator workflows                              | Sprint 8.3   |

Backed by PostgreSQL (system of record) and Redis/BullMQ (job coordination), introduced in
Sprint 0.2.

## Dependency rules

- Packages depend on each other only through public entry points (lint-enforced).
- Shared packages never import application code (lint-enforced).
- Domain types do not depend on NestJS, the ORM, BullMQ or provider SDKs.
- Provider-specific logic lives inside connector packages.
