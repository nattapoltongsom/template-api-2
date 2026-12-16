Read [AGENTS.md](../AGENTS.md) first. Keep context minimal and load only the task guide you need:
- Deterministic Guardrails: [docs/guardrails/README.md](../docs/guardrails/README.md)
- Coding / Architecture / Locked Decisions: [docs/guides/architecture.md](../docs/guides/architecture.md)
- New Domain Recipe: [docs/ai-harness/recipes/add-domain.md](../docs/ai-harness/recipes/add-domain.md)
- Unit & HTTP Integration Tests: [docs/guides/testing.md](../docs/guides/testing.md)
- PR Review & Change Impact: [docs/guides/pr-review.md](../docs/guides/pr-review.md)

When reviewing a Pull Request on GitHub, always post a concise summary covering:
1. What changed by layer (`api`, `domain`, `infrastructure`, `migrations`, `helpers/config`).
2. Which existing endpoints or callers in `src/` are impacted by the modified symbols/tables.
3. Any layer boundary violations, missing `CustomError` / `null` handling, SQL parameterization issues, or missing unit tests.
