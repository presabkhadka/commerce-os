# ADR-0001: Repository and engineering tooling

- **Status:** Accepted
- **Date:** 2026-11-26
- **Deciders:** Project owner

## Context

Sprint 0.1 (blueprint §18, §24) requires a reproducible monorepo with strict TypeScript,
formatting, linting, tests and CI. The codebase will contain several deployable apps and many
shared packages and connectors.

## Decision

| Concern         | Choice                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------ |
| Runtime         | Node.js 24 LTS, pinned via `.nvmrc` and `engines`                                                |
| Package manager | pnpm 12 workspaces, pinned via `packageManager`                                                  |
| Task runner     | Plain `pnpm -r` scripts; Turborepo deferred until build times justify it                         |
| Language        | TypeScript 6.0, strict + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`, ESM/NodeNext |
| Lint            | ESLint 10 flat config, typescript-eslint `strictTypeChecked`, import-x (order, no-cycle)         |
| Format          | Prettier                                                                                         |
| Tests           | Vitest with per-package projects, V8 coverage                                                    |
| Validation      | Zod (starting with environment config)                                                           |
| CI              | GitHub Actions                                                                                   |
| License         | MIT                                                                                              |

Workspace packages publish a custom `@commerce-os/source` export condition pointing at
TypeScript sources, used by typecheck, lint and tests, while `dist/` is used at runtime.

## Consequences

- TypeScript 7 is not used yet: typescript-eslint 8 supports `<6.1`. Revisit when it adds support.
- No build orchestration cache; acceptable while the package count is small.
- Each package needs `tsconfig.json` (typecheck incl. tests) and `tsconfig.build.json` (emit).
