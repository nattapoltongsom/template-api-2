# Recipe: Add a New Domain End-to-End

Load this recipe when scaffolding a brand-new business domain or endpoint flow.
First confirm no existing domain in `src/domain/`, repository in `src/infrastructure/repositories/`, or adapter in `src/infrastructure/adapters/` already owns this concept (Reuse Before Creating).

---

## Step 1: Database Migration (DB-backed flows only)
1. Run `npm run db-migrate:create-sql --message=create-<plural>-table`.
2. Delete any auto-generated `migrations/package.json`.
3. Write idempotent DDL in `migrations/sqls/<ts>-create-<plural>-table-up.sql` and matching rollback in `-down.sql`.

## Step 2: Domain Layer (`src/domain/<feature>/`)
Create only what the domain needs (zero `express`, `pg`, `axios`, `config` imports):
- `entity.ts` — Rich domain class with private `_snake_case` fields, `get*()`/`set*()`, and single-entity business rules/helpers.
- `model.ts` — Plain input/output TypeScript interfaces (decoupled from Express `Request` and 3rd-party wire JSON).
- `interface.ts` — `<Feature>ServiceInterface` contract consumed by controllers.
- `service.ts` — `<Feature>Service implements <Feature>ServiceInterface` injecting `*-interface.ts` via constructor.

Reference: `src/domain/user/` (DB flow) or `src/domain/member/` (External API flow).

## Step 3: Infrastructure Layer (`src/infrastructure/`)
- **DB Repository** (`src/infrastructure/repositories/<feature>/`):
  - `<feature>-repository-interface.ts` (contract imported by Domain Service)
  - `<feature>-repository.ts` (injects `PostgresPool`, parameterized SQL `$1, $2`, returns `null` on empty lookup, hydrates `Entity`, wraps DB errors into `CustomError`)
- **External HTTP Adapter** (`src/infrastructure/adapters/<external>/`):
  - `model.ts` (exact upstream wire DTOs)
  - `<external>-adapter-interface.ts`
  - `<external>-adapter.ts` (reads `process.env.<EXTERNAL>_BASEURL`, calls `axios`, catches via `handleHttpError(error)`)
  - Add `<EXTERNAL>_BASEURL` to `src/config/local.env` and `src/config/service.ts` (including required env validation for non-local environments).

## Step 4: API Transport Layer (`src/api/`)
1. `src/api/middlewares/request-validators/<feature>-validate.ts` — validate `params`/`query`/`body`, throw `BadRequestError({ code: ErrorCode.INVALID_INPUT, message })`.
2. `src/api/controllers/<feature>-controller.ts` — implements `Router`, depends on `<Feature>ServiceInterface` (never concrete `service.ts`), binds handlers (`this.method.bind(this)`), throws `NotFoundError` when `GET` lookup returns `null`.
3. `src/api/di/container.ts` — add enum keys to `ProviderName`, instantiate concrete classes in `Container.initialize()`, and register in `instances`.
4. `src/api/routes.ts` — retrieve controller from `container` and mount `router.use('/<plural>', logRequest(), <feature>Controller.route())`.

## Step 5: Tests & Verification Gate
1. Add unit tests per [`docs/guides/testing.md`](../../guides/testing.md) (service, repository/adapter, validator, entity business methods).
2. Add HTTP smoke test cases in `__test__/integration/app.test.ts` covering happy path, validation `400`, and `404` / error response shape.
3. Run `npm run verify` (`check:ci` + `arch:check` + `build` + `test`) and confirm zero errors before opening a PR.
