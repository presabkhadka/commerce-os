# Commerce OS

Open-source, developer-first commerce integration and intelligence platform.

Commerce OS connects the systems a commerce business runs on — storefronts, marketplaces, payment
providers, analytics and ad networks — preserves their raw data with provenance, and normalizes it
into a consistent commerce model exposed through documented APIs, an SDK and a CLI.

> **Status:** Phase 0 — repository foundation. Nothing runnable yet beyond the toolchain.
> See the [project blueprint](docs/commerce-os-project-blueprint.md) for the full specification and
> delivery plan.

## Requirements

| Tool    | Version                                                   |
| ------- | --------------------------------------------------------- |
| Node.js | 24 LTS (see `.nvmrc`)                                     |
| pnpm    | 12 (pinned via `packageManager`; `corepack enable` works) |

## Getting started

```bash
pnpm install --frozen-lockfile
cp .env.example .env      # optional for now; no process reads it yet
pnpm verify                 # format check, lint, typecheck, test, build
```

## Commands

| Command              | What it does                                        |
| -------------------- | --------------------------------------------------- |
| `pnpm format`        | Format all files with Prettier                      |
| `pnpm format:check`  | Verify formatting (used in CI)                      |
| `pnpm lint`          | ESLint with type-aware rules, zero warnings allowed |
| `pnpm lint:fix`      | Apply auto-fixable lint changes                     |
| `pnpm typecheck`     | Strict TypeScript check of every workspace package  |
| `pnpm test`          | Run all Vitest projects once                        |
| `pnpm test:watch`    | Vitest in watch mode                                |
| `pnpm test:coverage` | Tests with V8 coverage report                       |
| `pnpm build`         | Compile every package to `dist/`                    |
| `pnpm clean`         | Remove build output and coverage                    |
| `pnpm verify`        | Everything CI runs, in the same order               |

## Repository layout

```text
apps/                 Deployable processes (api, worker, cli) — added from Sprint 1.1
packages/             Shared libraries with explicit public entry points
  config/             Environment schema and fail-fast loader
  connectors/         Provider connector packages — added from Phase 7
docs/
  adr/                Architecture Decision Records
  commerce-os-project-blueprint.md
```

Packages are introduced only when a real responsibility and dependency boundary exist.

## Documentation

- [Architecture overview](ARCHITECTURE.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Architecture decisions](docs/adr/)

## License

[MIT](LICENSE)
