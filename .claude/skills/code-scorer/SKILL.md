---
name: code-scorer
description: Scoring rubric and PR template for the reviewer agent
---

# Code Scorer

## Scoring rubric

### Correctness (25%)

| Score | Meaning |
|---|---|
| 10 | Every story implemented, API contract followed exactly, no missing features |
| 8-9 | All stories done, minor deviations from contract with valid justification |
| 6-7 | 1-2 stories incomplete or contract endpoints missing |
| 4-5 | Multiple stories missing or major contract violations |
| 1-3 | Core functionality absent |

Check:
- Every story in stories.json has corresponding code
- Every endpoint in api_contract.json is implemented with matching method, path, and response shape
- No stubs or TODO comments left in production code

### Code quality (20%)

| Score | Meaning |
|---|---|
| 10 | Exemplary: could be used as a teaching example |
| 8-9 | Clean, consistent, well-named, no dead code |
| 6-7 | Mostly clean with a few rough spots |
| 4-5 | Inconsistent style, poor names, or notable duplication |
| 1-3 | Difficult to understand or maintain |

Check:
- Variable and function names are descriptive
- No commented-out code
- No unnecessary duplication (3+ identical blocks should be a function)
- Components and routes have a single clear responsibility

### Error handling (20%)

| Score | Meaning |
|---|---|
| 10 | All error paths handled, user-friendly messages, no unhandled promise rejections |
| 8-9 | All async ops covered, minor gaps in edge cases |
| 6-7 | Most paths covered, 1-2 missing cases |
| 4-5 | Several uncovered error paths |
| 1-3 | Minimal or no error handling |

Check (backend):
- Every route handler has try/catch
- All inputs validated before DB operations
- 404 returned for missing resources, not 500

Check (frontend):
- Every fetch has .catch or try/catch
- Error state shown to user
- Loading state prevents double-submission

### Test coverage (20%)

| Score | Meaning |
|---|---|
| 10 | All happy + error paths tested, edge cases included |
| 8-9 | Happy path + most error paths, minor gaps |
| 6-7 | Happy path only, or tests exist but are shallow |
| 4-5 | Only a few smoke tests |
| 1-3 | No meaningful tests |

Check:
- Tests actually assert on response bodies / rendered content, not just status codes
- Error paths are tested, not just happy paths
- Tests use beforeEach cleanup so they're independent

### Security (15%)

| Score | Meaning |
|---|---|
| 10 | No vulnerabilities, follows best practices |
| 8-9 | No critical issues, minor hardening possible |
| 6-7 | 1 minor vulnerability or missing best practice |
| 4-5 | 1 exploitable vulnerability |
| 1-3 | Multiple vulnerabilities |

Check:
- No string concatenation in SQL queries (use prepared statements)
- No eval() or dangerouslySetInnerHTML with user input
- No secrets in source code
- User input trimmed and validated before use
- No path traversal in file operations

## PR description template

```markdown
## AgentMaestro MVP — {brief title}

{1-2 sentence summary of what was built}

### Stories completed
{list story IDs and titles}

### API endpoints
{list method + path for each endpoint}

### Test results
- Frontend: {X}/{Y} tests passing
- Backend: {X}/{Y} tests passing

### Notes
{any known limitations or deferred improvements}

---
🤖 Built by AgentMaestro — autonomous multi-agent development system
```

## Required change format

Each required change must be specific enough that a developer can fix it
without asking clarifying questions:

Good:
```json
{
  "file": "workspace/backend/routes/items.js",
  "line": 31,
  "issue": "PATCH handler does not validate that 'done' is a boolean — a string like 'true' would silently be cast to 1",
  "required_fix": "Add: if (typeof done !== 'boolean') return res.status(400).json({ error: 'done must be a boolean' })"
}
```

Bad:
```json
{
  "file": "workspace/backend/routes/items.js",
  "issue": "Better validation needed",
  "required_fix": "Add validation"
}
```
