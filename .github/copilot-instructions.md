Read [AGENTS.md](../AGENTS.md) first. Keep context minimal and load only the task guide you need:
- Coding / Architecture / Locked Decisions: [docs/ai/architecture-and-coding.md](../docs/ai/architecture-and-coding.md)
- New Domain Recipe: [docs/ai/recipes/add-domain.md](../docs/ai/recipes/add-domain.md)
- Unit & HTTP Integration Tests: [docs/ai/testing.md](../docs/ai/testing.md)
- PR Review & Change Impact: [docs/ai/pr-review.md](../docs/ai/pr-review.md)

When reviewing a Pull Request on GitHub, always post a concise summary covering:
1. What changed by layer (`api`, `domain`, `infrastructure`, `migrations`, `helpers/config`).
2. Which existing endpoints or callers in `src/` are impacted by the modified symbols/tables.
3. Any layer boundary violations, missing `CustomError` / `null` handling, SQL parameterization issues, or missing unit tests.
