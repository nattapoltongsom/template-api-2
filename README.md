# Express TypeScript API Starter Template (`template-api`)

Layered / Clean Architecture API template built with **Node 26**, **Express 5**, **TypeScript 6**, **PostgreSQL (`pg` + `db-migrate`)**, **Biome**, and **Jest**.

## Architecture & Reference Flows

1. **External Adapter Flow (`/members`):**
   `MemberController` → `MemberService` → `MockoonAdapter` (`axios.get` → `${process.env.MOCKOON_BASEURL}/api/v1/members/:id`)
2. **Database Repository Flow (`/users`):**
   `UserController` → `UserService` (`User`) → `UserRepository` → `PostgresPool` (`users` table)

All layers are wired via Dependency Injection in `src/api/di/container.ts`.

## Project Structure

```text
├── .github/
│   ├── copilot-instructions.md       # GitHub AI PR review rules
│   ├── pull_request_template.md      # Concise PR change & impact checklist
│   └── workflows/
│       └── pr-quality-check.yml      # Auto PR change/impact comment + lint, build, test & audit gate
├── AGENTS.md                         # Lean universal AI router (~25 lines, low token usage)
├── docs/ai/                          # On-demand guides (loaded by AI only when relevant)
│   ├── architecture-and-coding.md    # Deep layer boundaries (Entity vs Model vs Service, Repo, Adapter, DI)
│   ├── pr-review.md                  # PR code review & cross-endpoint impact analysis
│   └── testing.md                    # Unit testing rules & minimum cases per layer
├── migrations/                       # db-migrate JS wrappers + sqls/*-up.sql & *-down.sql
├── src/
│   ├── api/
│   │   ├── controllers/         # Express route controllers (MemberController, UserController)
│   │   ├── di/container.ts      # Dependency Injection container
│   │   ├── middlewares/         # Auth, error handler, request logger, validators
│   │   └── routes.ts            # Main Express router
│   ├── cmd/start.ts             # HTTP server entrypoint
│   ├── config/                  # ConfigService, db-migrate database.ts, local.env
│   ├── domain/                  # Entities, domain models, service interfaces & services
│   ├── helpers/                 # Custom errors, HTTP error mapper, structured logger
│   └── infrastructure/
│       ├── adapters/mockoon/    # External HTTP adapter (Mockoon)
│       ├── db/postgres.ts       # PostgreSQL connection pool wrapper
│       └── repositories/user/   # UserRepository & user-repository-interface.ts
└── __test__/unit/               # Jest unit tests
```

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start local PostgreSQL 19 container (matches src/config/local.env)
docker compose up -d

# 3. Run SQL migrations
npm run db-migrate:up

# 4. Start dev server (http://localhost:3000)
npm run dev
```

## Creating New Database Migrations (Code-First SQL Workflow)

```bash
# Generate migration JS + migrations/sqls/<timestamp>-<name>-up.sql & -down.sql
npm run db-migrate:create-sql --message=add-orders-table

# Apply / rollback migrations
npm run db-migrate:up
npm run db-migrate:down
```

## Sample `curl` Requests

### Flow 1: External Adapter (Mockoon at `MOCKOON_BASEURL`)

```bash
curl http://localhost:3000/members/mem-001 \
  -H "Authorization: Bearer sample-token"
```

### Flow 2: Database Repository (PostgreSQL)

```bash
# Create user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Jane", "lastname": "Doe", "email": "jane.doe@example.com"}'

# Get user by id
curl http://localhost:3000/users/1
```
