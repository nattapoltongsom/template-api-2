# PR Code Review & Change Impact Guide

Read this file when reviewing code or preparing a Pull Request summary.

## 1. How to Trace Project Impact
Inspect `git diff` against the base branch and trace impact directly from the codebase:
1. **Find Modified Symbols**: Identify every changed function, method signature, `Entity`, `model.ts`, `ErrorCode`, helper, env var, or SQL table/column.
2. **Trace Callers Across Routes**: Search `src/` for all imports/callers of those symbols up to `src/api/controllers/*` and `src/api/routes.ts` to list **every existing API endpoint affected** by the change.
3. **Check Regression & Bugs**:
   - Layer violation (`pg`/`axios` imported in `domain/` or `controllers/`, or missing DI registration in `container.ts`)?
   - Contract break (changed request/response fields, status codes, or existing SQL columns without backward compatibility)?
   - Missing edge-case handling (`null` / empty DB rows, unvalidated `:id` or body fields, unmapped `axios` errors, missing `-down.sql`, or non-parameterized SQL)?
   - Missing or weak unit / HTTP integration tests for changed branches?

## 2. Standard PR Summary Output Format
When reviewing changes or drafting a PR description, output this compact summary (matching [`.github/pull_request_template.md`](../../.github/pull_request_template.md)):

```markdown
### 1. What Changed
- <bullet summary of added/modified files by layer>

### 2. Impact on Existing Project & Endpoints
- **Endpoints Added/Updated:** `<METHOD /path>`
- **Existing Endpoints / Shared Modules Affected:** `<None — isolated new flow | list affected routes & why>`
- **DB / Env Changes:** `<None | migration files & new env vars>`

### 3. Review Findings
- **Critical / Important Issues:** `<None | file:line + fix>`
- **Verification:** `npm run verify` (`check:ci` / `arch:check` / `build` / `test`) status
```
