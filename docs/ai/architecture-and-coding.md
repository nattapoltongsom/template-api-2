# Architecture, Layer Boundaries & Coding Patterns

Read this file when implementing features, refactoring, or adding domains/migrations.

---

## 1. Deep Layer Responsibilities (Where Every Piece of Code Lives)

Dependency flow is strictly one-way: **`api` → `domain` → `infrastructure` (via interfaces)**.

### A. Bootstrap & Transport Layer (`src/cmd/`, `src/index.ts`, `src/api/`)
- **`src/cmd/start.ts` & `src/index.ts`**: Server startup, `SIGTERM`/`SIGINT` graceful shutdown (closes HTTP server & drains `PostgresPool`), and global Express pipeline (`helmet`, `cors`, `correlator`, `express.json({ limit: '1mb' })`, `router`, `errorHandler`). Zero business logic.
- **`src/api/routes.ts`**: Registers top-level URL prefixes (`/members`, `/users`), liveness/readiness probes (`GET /health`, `GET /health/ready`), and fallback `404 NotFoundError` JSON handler.
- **`src/api/controllers/router-interface.ts`**: Shared `Router` and `ReadinessProbeDependency` contracts (kept separate from `routes.ts` to avoid circular imports).
- **`src/api/middlewares/auth-middleware.ts` (+ `src/types/express/index.d.ts`)**: Verifies auth headers/JWTs and attaches decoded user context to `req`. Does not query business tables directly unless checking auth state.
- **`src/api/middlewares/request-validators/<feature>-validate.ts`**: **Input Gatekeeper**. Validates `req.params`, `req.query`, and `req.body` (types, non-empty `.trim()`, positive integer IDs, email/regex formats, DB `VARCHAR` length limits). Throws `new BadRequestError({ code: ErrorCode.INVALID_INPUT, message })` before the controller runs.
- **`src/api/controllers/<feature>-controller.ts`**: **HTTP Adapter only**.
  - Allowed: Extract validated values from `req`, normalize simple input strings (`.trim()`, `.toLowerCase()`), call Domain `*ServiceInterface`, throw `NotFoundError` when a `GET` lookup returns `null`, and return status codes via `http-status-codes`. Always bind route handlers (`this.createUser.bind(this)`).
  - Forbidden: Multi-step business `if/else` rules, SQL queries, `axios` calls, or instantiating repositories/adapters.
- **`src/api/di/container.ts`**: **Composition Root**. The single file allowed to `new` concrete infrastructure, service, and controller classes (`ProviderName` enum + `Container.initialize()`).

### B. Domain Layer (`src/domain/<feature>/`) — Pure Business Core
**Hard Rule**: Never import `express`, `axios`, or `pg` inside `src/domain/`.

- **`entity.ts` (Rich Domain Entity — Class with State + Object Behavior)**:
  - Represents a core domain object (`User`, `Order`). Holds private `_snake_case` fields with explicit `get*()` / `set*()` methods.
  - **Can and SHOULD hold self-contained business logic** operating on its own state so callers can use the object cleanly — e.g., computed helpers (`user.getFullName()`), state checks (`order.canCancel()`, `member.isVip()`), or state transitions (`order.markAsPaid()`).
  - Reference: `src/domain/user/entity.ts`.
- **`model.ts` (Domain Input/Output Contracts & Value Objects)**:
  - Defines plain `interface` / `type` contracts for Service inputs and outputs (`CreateUserInput`, `MemberModel`), or small immutable Value Objects / pure mapper helpers when transforming domain data.
  - Keeps Domain Services decoupled from Express `Request` objects and external 3rd-party API schemas.
- **`interface.ts` & `service.ts` (Use-Case Orchestrator)**:
  - `<Feature>Service implements <Feature>ServiceInterface`, receiving `*RepositoryInterface` and/or `*AdapterInterface` via constructor injection.
  - Orchestrates multi-step workflows across dependencies (e.g., fetch external profile from Adapter → validate rule on Entity → persist via Repository). Push single-object rules down into `entity.ts` rather than bloating `service.ts`.

### C. Infrastructure Layer (`src/infrastructure/` & `migrations/`)
- **`migrations/`**: Created via `npm run db-migrate:create-sql --message=<name>`. Contains `<ts>-<name>.js` + `migrations/sqls/<ts>-<name>-up.sql` and `-down.sql`. Delete any auto-generated `migrations/package.json`.
- **`src/infrastructure/db/postgres.ts`**: `PostgresPool` wrapper around `pg.Pool` providing `query()`, `withTransaction(fn)` (multi-query `BEGIN`/`COMMIT`/`ROLLBACK`), `ping()`, and `close()`.
- **`src/infrastructure/repositories/<feature>/`**:
  - `<feature>-repository-interface.ts`: Contract consumed by Domain Services (always prefix filename with `<feature>-`).
  - `<feature>-repository.ts`: Injects `PostgresPool`. Uses parameterized SQL (`$1, $2`), `result.shift()?.id` for `INSERT ... RETURNING id`, `if (result.length === 0) return null` for lookups, `private mapTo<Feature>Entity(row)` to hydrate `Entity`, and `try/catch` logging `console.error` + throwing `BadRequestError` / `CustomError`.
  - Reference: `src/infrastructure/repositories/user/user-repository.ts`.
- **`src/infrastructure/adapters/<external>/`**:
  - `model.ts`: **External Wire DTOs** matching the 3rd-party API's exact JSON shape. Never leak external DTOs directly into controllers if they diverge from domain models; map them so external API changes stay isolated inside the adapter.
  - `<external>-adapter-interface.ts` & `<external>-adapter.ts`: Build URL from `process.env.<EXTERNAL>_BASEURL`, call `axios.get`/`post` directly with explicit headers (`Authorization: \`Bearer \${token}\``), and `catch (error) { throw handleHttpError(error); }`.
  - Reference: `src/infrastructure/adapters/mockoon/mockoon-adapter.ts`.

### D. Cross-Cutting Support (`src/config/` & `src/helpers/`)
- **`src/config/`**: `service.ts` (`ConfigService` & env loader), `database.ts` (`db-migrate` profile), `local.env` (must match `docker-compose.yml`).
- **`src/helpers/`**: Technical utilities shared across the entire app:
  - `enum/error-code.ts`: Machine-readable `ErrorCode` enum values (always use explicit string initializers).
  - `errors/*-error.ts`: `CustomError` subclasses (`BadRequestError`, `UnauthorizeError`, `ForbiddenError`, `NotFoundError`, `InternalError`) handled centrally by `error-handler.ts`.
  - `error-helper.ts`: `handleHttpError(error)` translating `axios` errors into `CustomError`.
  - `datetime-helper.ts`: Standard UTC date helpers (`getDateNowUtc()`, `toDate()`, `toIsoUtc()`) powered by `luxon` — reuse this instead of custom date parsing.
  - `Logger/logger-helper.ts`: Singleton `logger` with automatic `correlationId`.

---

## 2. Step 0: Discovery & Reuse Rule (Preventing Duplicate Logic Across AIs)
Before creating any new folder or file, scan existing modules so all team members and AI tools build in one direction:
- **Same Business Domain**: If the feature belongs to an existing domain (e.g., `user`, `member`), add methods to that domain's `entity.ts` / `service.ts` and models to its `model.ts` rather than creating a parallel domain folder.
- **Same Database Table**: Keep **one Repository per table/aggregate**. Add new query methods (`getByEmail`, `updateStatus`, etc.) to the existing `<feature>-repository.ts` + `<feature>-repository-interface.ts`.
- **Same External Provider**: Keep **one Adapter per external service (`<EXTERNAL>_BASEURL`)**. Add new endpoint calls to the existing `<external>-adapter.ts` rather than creating a second `axios` wrapper for the same upstream system.
- **Shared Utilities & Error Codes**: Check `src/helpers/` and `src/helpers/enum/error-code.ts` before writing date/string helpers or adding new error codes.

---

## 3. Checklist for Adding a New Domain End-to-End
1. **DB Table (if needed)**: `npm run db-migrate:create-sql --message=create-<name>-table` → write `up.sql` & `down.sql`.
2. **Domain**: Create `src/domain/<feature>/{entity.ts,model.ts,interface.ts,service.ts}`.
3. **Infrastructure**: Create Repository (`src/infrastructure/repositories/<feature>/`) or External Adapter (`src/infrastructure/adapters/<external>/`) + env var in `local.env` & `ConfigService`.
4. **API**: Create `request-validators/<feature>-validate.ts` and `controllers/<feature>-controller.ts`.
5. **DI & Routing**: Register in `ProviderName` + `Container.initialize()` (`src/api/di/container.ts`) and mount in `src/api/routes.ts`.
6. **Tests & Check**: Follow [`docs/ai/testing.md`](./testing.md), then run `npm run verify` (`check:ci` + `arch:check` + `build` + `test`).

---

## 4. Non-Goals & Locked Stack Decisions (Preventing Drift)
Do **not** replace or refactor away from these intentional template choices unless the user explicitly asks:
- **Raw `pg` + `db-migrate` SQL**: Do not introduce an ORM/query builder (Prisma, TypeORM, Drizzle, Knex). Keep parameterized SQL (`$1, $2`) inside repositories and SQL migrations in `migrations/sqls/`.
- **Manual DI Container (`src/api/di/container.ts`)**: Do not add reflection/decorator DI frameworks (`inversify`, `tsyringe`). Keep `ProviderName` + `Container.initialize()`.
- **Explicit Request Validators**: Do not pull in new schema libraries (`zod`, `joi`, `class-validator`) unless explicitly requested; follow `src/api/middlewares/request-validators/*-validate.ts`.
- **Interface Placement**: Keep `<feature>-repository-interface.ts` and `<external>-adapter-interface.ts` alongside their implementations under `src/infrastructure/` — enforced automatically by `.dependency-cruiser.cjs`.
- **Error Contract**: Always throw `CustomError` subclasses (`src/helpers/errors/`) using `ErrorCode` enum values; never return ad-hoc error JSON shapes from controllers or services.
- **Date/Time**: Always use `src/helpers/datetime-helper.ts` (`luxon` UTC helpers); never add `moment`/`dayjs` or mix local-timezone `new Date()` formatting.
- **Test Boundaries**: Keep controller logic thin and verify HTTP wiring via `__test__/integration/app.test.ts` (`light-my-request` in-memory + `createApp`, sandbox-safe without opening TCP ports), not controller unit tests.
