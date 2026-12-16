# Testing Guidelines (`__test__/unit/` & `__test__/integration/`)

Read this file when writing or updating Jest tests. Keep tests focused, fast, and honest.

## 1. What to Test vs. What to Skip
Per [`jest.config.ts`](../../jest.config.ts) (`!src/api/**`, `!src/cmd/**`, `!src/config/**`, `!src/types/**`):

| Target | Test Location | Required? |
| :--- | :--- | :--- |
| **Domain Entity** (when it has business methods) | `__test__/unit/domain/<feature>/entity.test.ts` | Yes (skip if entity only has plain getters/setters) |
| **Domain Service** | `__test__/unit/domain/<feature>/service.test.ts` | **Mandatory** |
| **Repository** | `__test__/unit/infrastructure/repositories/<feature>-repository.test.ts` | **Mandatory** |
| **External Adapter** | `__test__/unit/infrastructure/adapters/<external>-adapter.test.ts` | **Mandatory** |
| **Request Validators** | `__test__/unit/validators/request-validators.test.ts` | **Mandatory** |
| **Config / Helpers / Error Mappers** | `__test__/unit/config/` or `__test__/unit/helpers/<name>.test.ts` | **Mandatory** (when added/changed) |
| **DI Container** | `__test__/unit/di/container.test.ts` | **Mandatory** (auto-verifies all `ProviderName` entries resolve) |
| **HTTP Wiring (Routes / Middleware / Error Pipeline)** | `__test__/integration/app.test.ts` | **Mandatory** (`light-my-request` in-memory against `createApp(mockContainer)`, sandbox-safe) |
| **Controllers / Routes / `cmd` (Unit)** | *(Excluded)* | **Do NOT create isolated controller unit tests** — test via `__test__/integration/app.test.ts` |

## 2. Minimum Cases Per File (Avoid Test Bloat)
Write concise `describe` / `it` blocks covering real behavior — never placeholder `expect(true).toBe(true)`:
- **Domain Service**: Happy path return value + verify exact arguments/Entity passed to mocked Repository/Adapter interface (plus any branching business rule).
- **Repository**:
  1. `create`: Assert parameterized SQL string + values array passed to `mockDb.query`, and returned ID (`result.shift()?.id`).
  2. `getBy*`: Assert hydrated `Entity` when rows exist, and `null` when `rows` is `[]`.
  3. Error path: Mock `mockDb.query.mockRejectedValue(new Error(...))` and assert `.rejects.toBeInstanceOf(BadRequestError)` (mute expected error log with `jest.spyOn(console, 'error').mockImplementation(() => undefined)` and restore in `afterEach`).
- **External Adapter**: `jest.mock('axios')`; assert full URL (`process.env.<EXT>_BASEURL`), headers (`Authorization: Bearer ...`), returned `response.data`, and mapped `CustomError` (e.g., `NotFoundError` / `InternalError`) on rejection.
- **Request Validator**: 1 valid request (`expect(next).toHaveBeenCalledTimes(1)`) + invalid inputs (`expect(() => validator()(badReq, res, next)).toThrow(BadRequestError)`).
- **HTTP Integration Smoke (`__test__/integration/app.test.ts`)**: Inject mocked services into `createApp(new Container(...))` and verify happy path status/JSON, validation `400`, `404`, and `500` error pipeline behavior for each route group.

## 3. Verification Commands
- Full verification gate (with coverage threshold guard): `npm run verify`
- Fast iteration while developing: `npm run test:unit`, `npm run test:integration`, or `npx jest <path-to-test> --no-coverage`
