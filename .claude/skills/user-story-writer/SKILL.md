---
name: user-story-writer
description: Writing structured user stories with acceptance criteria from a product brief
---

# User Story Writer

## Story format

Every story follows this exact JSON shape in state/stories.json:

```json
{
  "id": "US001",
  "title": "Add a new task",
  "description": "As a user, I want to type a task name and submit it so that it appears in my task list.",
  "acceptance_criteria": [
    "Given the task input is empty, when the user clicks Add, then an error message 'Task name is required' is shown",
    "Given the user types a task name and clicks Add, then the task appears at the bottom of the list",
    "Given the task is added successfully, then the input field is cleared"
  ],
  "assigned_to": "both"
}
```

## Assignment rules

| assigned_to | When to use |
|---|---|
| `frontend` | UI-only story: layout, navigation, display logic, no API calls |
| `backend` | Data-only story: business logic, persistence, no user interface |
| `both` | Story requires a UI and a backend API endpoint together |

## Acceptance criteria rules

- Must be in Given/When/Then format
- "Then" clause must be observable (visible in UI or verifiable via API response)
- Minimum 2 criteria per story
- Cover: happy path, at least one error/edge case
- Avoid: "The system should be fast", "Code should be clean" — these are not testable

## API contract rules

Each endpoint in state/api_contract.json must:
- Specify method, path, request body (or null), query params (or []), and response shape
- Include at least one error_response
- Use realistic example values (not "string" or 0 — use real plausible values)
- Paths use kebab-case: /api/todo-items not /api/todoItems

## Common mistakes to avoid

- Don't assign stories "frontend" that require reading from an API
- Don't assign stories "backend" that have visible UI requirements
- Don't write acceptance criteria that can't be automated
- Don't define endpoints without corresponding backend stories
