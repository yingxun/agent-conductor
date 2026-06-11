# AgentMaestro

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

### Step 4 — Review (run all concurrently in separate prompts)
```
Use reviewer to review story US001
Use reviewer to review story US002
Use story-auditor to audit story US001
Use story-auditor to audit story US002
(repeat for each story)
```

Each story is reviewed independently. Score >= 9 raises a PR for that story immediately.

### Step 5 — Rework (per failed story)
For each story that scored < 9, share its required_changes from state/review.json
with frontend-dev and/or backend-dev. Re-run reviewer for that story only.

**Hard limit: 3 iterations per story. After that, escalate to human review.**

## State Files

| File | Written by | Purpose |
|---|---|---|
| state/stories.json | business-analyst | Source of truth — all stories |
| state/api_contract.json | business-analyst | Frontend/backend coordination |
| state/test_results.json | tester | Pass/fail per story |
| state/review.json | reviewer | Per-story score, required changes, PR URL |
| state/story_audit.json | story-auditor | Per-story clarity/detail/TDD scores and suggestions |
| state/run_log.json | reviewer | Per-story iteration count and pass/fail history |

## run_log.json shape

Updated automatically by the reviewer agent after each story review:

```json
{
  "brief": "Build a todo app with add, complete, and delete tasks",
  "max_iterations": 3,
  "stories": {
    "US001": {
      "iterations": 2,
      "passed": true,
      "history": [
        { "iteration": 1, "score": 7.4, "passed": false, "timestamp": "2026-06-03T10:00:00Z" },
        { "iteration": 2, "score": 9.1, "passed": true,  "timestamp": "2026-06-03T10:45:00Z" }
      ]
    },
    "US002": {
      "iterations": 1,
      "passed": false,
      "history": [
        { "iteration": 1, "score": 8.1, "passed": false, "timestamp": "2026-06-03T10:00:00Z" }
      ]
    }
  }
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
| frontend-dev | sonnet | React 19.2 + TypeScript + Tailwind — modern hooks, Actions, Server Components, performance optimisation |
| backend-dev | sonnet | Express routes + SQLite schema |
| tester | sonnet | Run tests, map results to stories |
| reviewer | opus | Per-story: score 1-10, required changes or raise individual PR |
| story-auditor | opus | Per-story: reverse-engineer intent from code+tests, score clarity/detail/TDD, suggest improvements |

## Skills

Located in .claude/skills/:

| Skill | Used by |
|---|---|
| user-story-writer | business-analyst |
| react-builder | frontend-dev |
| express-builder | backend-dev |
| test-writer | tester |
| code-scorer | reviewer |

## Dashboard

Real-time control panel at `dashboard/` that reads state files and shows per-story pipeline status.

### Stack
- Frontend: React 19 + Vite + Tailwind v4 (`dashboard/client/`) — follow `frontend-dev` agent spec
- Backend: Express + SSE (`dashboard/server.js`) on port 3002 — follow `backend-dev` agent spec

### Running
```bash
# Production (build then serve)
cd dashboard && npm run build && npm start

# Dev mode (two terminals)
cd dashboard && npm run dev:server      # server on :3002
cd dashboard/client && npm run dev      # client on :5173 with HMR
```

### What it shows
- **Pipeline**: all 6 agents (business-analyst → [frontend-dev, backend-dev] → tester → [reviewer, story-auditor]) with live status
- **Per-story chips**: test result, review score + iteration count, PR link
- **Expanded story**: dimension score bars, required changes, audit suggestions (shown when story hits max iterations)
- **Review history**: per-story iteration history table (newest first)
- **Stats**: stories written, test pass rates, stories shipped count

### State files read (all via `fs.watch`, broadcast on change)
All files in `state/` — `buildState()` in `dashboard/server.js` aggregates them into a single SSE payload.

## Status

- [x] .claude/agents/ — all 6 agent markdown files
- [x] .claude/skills/ — all 5 skill SKILL.md files
- [x] state/ — placeholder JSON files
- [x] workspace/frontend — Vite 5 + React 18 + Tailwind v4 + Vitest 2
- [x] workspace/backend — Express 5 + better-sqlite3 + Jest + Supertest
- [x] dashboard/ — React 19 + Tailwind v4 client, Express SSE server, per-story pipeline view
- [ ] First test run: "Build a todo app with add, complete, and delete tasks"

## Environment Notes (important for agents)

- Node: v18.16.0 — use Vitest v2, NOT v4 (v4 requires Node 20+)
- Tailwind: v4 via @tailwindcss/vite plugin — no postcss.config needed
- @tailwindcss/oxide-darwin-arm64 must be explicitly installed (npm optional dep bug)
- backend package.json has "type": "module" — all files use ESM import/export
- Jest ESM: run via `node --experimental-vm-modules node_modules/.bin/jest`
