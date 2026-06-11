# Considerations

Design decisions and trade-offs worth remembering.

---

## Dashboard: No Anthropic API calls

**Decision:** The dashboard (`dashboard/server.js`) does not call the Anthropic API directly. All LLM work goes through Claude Code agents, which run on the user's Claude subscription.

**Why it matters:** The Anthropic SDK requires a separate, pay-as-you-go API key (`ANTHROPIC_API_KEY` from console.anthropic.com). This is distinct from a Claude Pro/Max/Team subscription, which only covers claude.ai and Claude Code. Using the SDK in the server would mean paying per token on top of the subscription.

**What was removed:** The grill session (`POST /api/grill/start`, `POST /api/grill/message`) and story generation (`POST /api/stories/generate`) endpoints originally streamed responses from `claude-opus-4-8` directly. These were stripped from the server.

**Alternative flow:**
- PRD grilling → run `/grill-with-docs` in Claude Code (subscription)
- Story generation → invoke the `business-analyst` agent in Claude Code (subscription)
- The dashboard remains a read-only observer of `state/` files; it reacts to changes via `fs.watch` and SSE

**If this changes:** Add `ANTHROPIC_API_KEY` to the server environment and restore the grill/generate endpoints. The feature code was working — it was removed for cost reasons only.
