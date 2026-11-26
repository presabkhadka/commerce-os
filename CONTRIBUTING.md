# Contributing to Commerce OS

Thanks for helping. This project values boring, well-tested, well-documented engineering.

## Development setup

1. Install Node.js 24 (`nvm use` reads `.nvmrc`) and pnpm 12 (`corepack enable`).
2. `pnpm install --frozen-lockfile`
3. `pnpm verify` must pass before you open a pull request.

## Workflow

Work is delivered in phases and sprints defined in the
[project blueprint](docs/commerce-os-project-blueprint.md). For every change:

- **Before:** state the goal, the requirements addressed, schema/security/operational risks, and
  the tests that will prove it works.
- **After:** run `pnpm verify`, list the files changed, and record known limitations.
- Do not implement features from a later phase "while you're there".
- Consequential technology choices need an ADR in `docs/adr/` (copy `0000-template.md`).

## Conventions

### Code

- TypeScript strict mode, ESM only (`"type": "module"`). Relative imports include the `.js`
  extension (NodeNext resolution).
- Use `import type` for type-only imports (enforced by lint).
- No `console.*` in library code; a structured logger arrives in Sprint 0.2.
- Money is never a floating-point number; timestamps are stored in UTC.

### Naming

| Thing               | Convention                     | Example                         |
| ------------------- | ------------------------------ | ------------------------------- |
| Files & directories | `kebab-case`                   | `sync-run.service.ts`           |
| Types, classes      | `PascalCase`                   | `SyncRun`, `EnvValidationError` |
| Functions, vars     | `camelCase`                    | `loadEnv`                       |
| Constants           | `UPPER_SNAKE_CASE` when global | `MAX_PAGE_SIZE`                 |
| Packages            | `@commerce-os/<name>`          | `@commerce-os/config`           |
| Tests               | `*.test.ts` under `test/`      | `test/env.test.ts`              |

### Module boundaries

- Import other workspace packages only through their public entry point
  (`@commerce-os/config`, never `@commerce-os/config/src/...`). Lint enforces this.
- Shared packages under `packages/` must never import from `apps/`.
- Domain code must not depend on NestJS, the ORM, BullMQ or provider SDKs (blueprint §3.5).
- Import cycles are lint errors.

### Workspace packages

Each package exposes a `@commerce-os/source` export condition pointing at `src/index.ts`. Tests,
typechecking and linting resolve sources directly, so no build is needed during development;
`pnpm build` emits `dist/` for runtime use.

## Tests

- Unit tests with Vitest live in each package's `test/` directory.
- Never use real customer data, real credentials or live provider calls in ordinary tests.
- Mocks are for tests only — a connector returning hard-coded data is not an integration.

## Security

- Never commit secrets. `.env` is git-ignored; only `.env.example` with placeholders is tracked.
- Never log credentials, tokens, authorization headers or personal data.
- Report vulnerabilities privately — see [SECURITY.md](SECURITY.md).

## Commits and pull requests

- Small, focused pull requests with a clear description of what and why.
- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`,
  `chore:`, `test:`, `refactor:`).
- CI must be green.
