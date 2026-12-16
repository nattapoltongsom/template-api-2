# AGENTS.md

Express 5 + TypeScript 6 + Node 26 + PostgreSQL (`pg` + `db-migrate`) + Biome + dependency-cruiser + Jest.
Architecture is strictly one-way: **`src/api` → `src/domain` → `src/infrastructure` (via interfaces)**.

## Commands
- Lint/format fix: `npm run check` (read-only CI check: `npm run check:ci`)
- Architecture boundary check: `npm run arch:check`
- Typecheck & build: `npm run build`
- Unit tests: `npm test`
- Create SQL migration: `npm run db-migrate:create-sql --message=<name>` (`up`: `npm run db-migrate:up`, `down`: `npm run db-migrate:down`)

## Core Rules (Always Active)
1. **Reuse Before Creating**: Always scan `src/domain/`, `src/infrastructure/`, and `src/helpers/` first. Extend an existing Domain/Entity/Service, Repository (same DB table), Adapter (same external API), or Helper/Enum instead of creating duplicates.
2. **Strict Layering**: Controllers never touch DB/`axios`. Domain (`entity`, `model`, `service`) never imports `pg`, `axios`, or `express`. Concrete classes are wired **only** in `src/api/di/container.ts`.
3. **Impact First**: Before editing existing methods, shared `helpers/`, `config/`, `entity.ts`, `model.ts`, or SQL tables, search all callers in `src/` to check which existing endpoints are affected.
4. **Errors & Security**: Throw `CustomError` subclasses (`src/helpers/errors/`). Use parameterized SQL (`$1, $2`). Read URLs/secrets from `process.env` / `ConfigService`.
5. **Done Criteria**: Every added/changed feature must include unit tests and pass `npm run check:ci`, `npm run arch:check`, `npm run build`, and `npm test`.

## Task-Specific Guides (Load ONLY the file needed for your current task to save tokens)
- **Writing or modifying code / adding a domain or migration** → Read [`docs/ai/architecture-and-coding.md`](docs/ai/architecture-and-coding.md)
- **Writing or updating unit tests** → Read [`docs/ai/testing.md`](docs/ai/testing.md)
- **Reviewing code or preparing a Pull Request summary** → Read [`docs/ai/pr-review.md`](docs/ai/pr-review.md)
