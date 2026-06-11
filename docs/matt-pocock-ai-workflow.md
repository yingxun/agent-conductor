# Matt Pocock — AI Coding Workflow Practices

> Distilled from: [Full Walkthrough: Workflow for AI Coding](https://www.youtube.com/watch?v=-QFHIoCo-Ko)
> Detailed summary: [Sean Weldon's blog](https://www.sean-weldon.com/blog/2026-04-27-workflow-for-ai-coding-matt-pocock)

---

## Core Principle

Software engineering fundamentals — not novel AI-specific techniques — are the key to productive AI-assisted coding. The workflow moves through four phases: **align → plan → implement → review**, with humans leading the first and last, and AI owning the middle.

---

## 1. Context Management

- **Stay in the smart zone**: Keep operations within ~100k tokens. Beyond this, attention degrades and output quality drops predictably.
- **Clear context, don't compact it**: Clearing returns the agent to its base system prompt — predictable and repeatable. Compacting is lossy and unpredictable.
- **Size tasks to fit**: Structure each task so it completes well within the smart zone. Don't overload a single agent.

---

## 2. Alignment (Before Writing Code)

- **Grill Me skill**: Run a systematic AI interview covering all implementation aspects before starting. Expect 40–100 questions. The goal is genuine shared understanding — both human and AI operating from identical context.
- **PRD**: Produce a Product Requirements Document from the grill session output.
- **Kanban with dependencies**: Structure work as a directed acyclic graph (DAG) showing which tasks block which, enabling parallel agent execution on independent branches.

---

## 3. Planning

- **Vertical slices over horizontal layers**: Implement complete flows (database → API → frontend) for one feature at a time. Gives early integrated feedback and enables independent parallel execution.
- **Deep module architecture**: Favour modules with minimal public interfaces and substantial internal encapsulation. Easier for AI to reason about and modify coherently.
- **Code is the primary artifact**: Avoid specs-to-code pipelines that bypass the actual implementation. Keep architectural control in the code itself.

---

## 4. Implementation (AFK)

- **Delegate fully once aligned**: After planning, implementation is autonomous. Stay away from keyboard — interrupting mid-task degrades output.
- **Prioritise systematically**: critical bugs → infrastructure → tracer bullets → quick wins.
- **Multi-agent parallelisation**: Use separate sandboxes (e.g. git branches) for concurrent agents. A merger agent combines completed work and resolves conflicts.
- **Model selection**: Use faster models (Sonnet) for implementation. Reserve more capable models (Opus) for review.

---

## 5. Quality Assurance

- **TDD — write failing tests first**: Prevents agents from "cheating" by writing tests that trivially pass existing code. Red → green → refactor.
- **Code review in the smart zone**: Keep review context clear and manageable so the reviewer (human or AI) operates with full cognitive capacity.
- **Manual QA**: Verify integrated end-to-end behaviour, not just component correctness. QA findings feed back into the backlog.

---

## 6. Coding Standards

- **Pull during implementation**: Make standards available for agents to retrieve on demand.
- **Push during review**: Supply standards alongside the code so the reviewer can directly compare against them.

---

## Skills Referenced

| Skill | Purpose |
|---|---|
| `grill-me` | Systematic pre-implementation interview to establish shared understanding |

---

## Summary Heuristics

1. Humans in for alignment and review; AI owns implementation.
2. Stay in the smart zone — clear context when in doubt.
3. Slice vertically, not horizontally.
4. Write tests before code.
5. Parallelise with DAG-structured tasks and isolated sandboxes.
6. Code is truth — not specs, not docs.
