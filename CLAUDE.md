# AgentForge

## What This Is

Autonomous multi-agent dev system. Takes a product brief and produces a tested,
reviewed MVP with a GitHub PR. Built on the Claude Agent SDK using filesystem-based
subagents and skills — runs entirely within Claude Code, no API billing.

## Stack

- Frontend: React + Vite + Tailwind CSS (responsive — mobile/tablet/desktop)
- Backend: Node.js + Express + better-sqlite3
- Agents: Claude Agent SDK filesystem-based subagents (.claude/agents/)
- Tests: Vitest + React Testing Library (frontend), Jest + Supertest (backend)
- PR: GitHub via `gh` CLI

## Running the Loop (manual orchestration via Claude Code)

### Step 1 — Write stories
```
Use business-analyst to write stories for: [your brief here]
```

### Step 2 — Build (run both concurrently in separate prompts)
```
Use frontend-dev to build the frontend stories
Use backend-dev to build the backend stories
```

### Step 3 — Test
```
Use tester to verify all stories pass
```

### Step 4 — Review
```
Use reviewer to score the code and raise a PR if score >= 9
```

### Step 5 — Rework (if score < 9)
Share state/review.json required_changes with frontend-dev and/or backend-dev.
Repeat from Step 2. Track iteration in state/run_log.json.

**Hard limit: 5 rework iterations. After that, escalate to human review.**

## State Files

| File | Written by | Purpose |
|---|---|---|
| state/stories.json | business-analyst | Source of truth — all stories |
| state/api_contract.json | business-analyst | Frontend/backend coordination |
| state/test_results.json | tester | Pass/fail per story |
| state/review.json | reviewer | Score, required changes, PR description |
| state/run_log.json | you (manually) | Iteration counter and history |

## Updating run_log.json

After each reviewer run, update state/run_log.json:

```json
{
  "brief": "Build a todo app with add, complete, and delete tasks",
  "iteration": 2,
  "max_iterations": 5,
  "history": [
    { "iteration": 1, "score": 7.4, "passed": false, "timestamp": "2026-06-03T10:00:00Z" },
    { "iteration": 2, "score": 9.1, "passed": true,  "timestamp": "2026-06-03T10:45:00Z" }
  ]
}
```

## Workspace Setup (first run only)

```bash
cd workspace/frontend
npm create vite@latest . -- --template react
npm install -D vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom jsdom @vitejs/plugin-react

cd workspace/backend
npm init -y
npm install express better-sqlite3 cors
npm install -D jest supertest
```

## Agent Definitions

Located in .claude/agents/:

| Agent | Model | Responsibility |
|---|---|---|
| business-analyst | opus | Brief → stories.json + api_contract.json |
| frontend-dev | sonnet | React + Tailwind components and pages |
| backend-dev | sonnet | Express routes + SQLite schema |
| tester | sonnet | Run tests, map results to stories |
| reviewer | opus | Score 1-10, required changes or raise PR |

## Skills

Located in .claude/skills/:

| Skill | Used by |
|---|---|
| user-story-writer | business-analyst |
| react-builder | frontend-dev |
| express-builder | backend-dev |
| test-writer | tester |
| code-scorer | reviewer |

## Status

- [x] .claude/agents/ — all 5 agent markdown files
- [x] .claude/skills/ — all 5 skill SKILL.md files
- [x] state/ — placeholder JSON files
- [x] workspace/frontend — Vite 5 + React 18 + Tailwind v4 + Vitest 2
- [x] workspace/backend — Express 5 + better-sqlite3 + Jest + Supertest
- [ ] First test run: "Build a todo app with add, complete, and delete tasks"

## Environment Notes (important for agents)

- Node: v18.16.0 — use Vitest v2, NOT v4 (v4 requires Node 20+)
- Tailwind: v4 via @tailwindcss/vite plugin — no postcss.config needed
- @tailwindcss/oxide-darwin-arm64 must be explicitly installed (npm optional dep bug)
- backend package.json has "type": "module" — all files use ESM import/export
- Jest ESM: run via `node --experimental-vm-modules node_modules/.bin/jest`
