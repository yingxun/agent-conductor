import express from 'express'
import { readFileSync, writeFileSync, watch, existsSync } from 'fs'
import { readdir } from 'fs/promises'
import { fileURLToPath } from 'url'
import { join, dirname } from 'path'

const __dir = dirname(fileURLToPath(import.meta.url))
const ROOT  = join(__dir, '..')
const STATE = join(ROOT, 'state')

const app = express()
const dist = join(__dir, 'client/dist')
if (existsSync(dist)) {
  app.use(express.static(dist))
}
app.use(express.json())
app.use(express.text({ type: 'text/plain', limit: '10mb' }))

function safeJSON(path, fallback = {}) {
  try { return JSON.parse(readFileSync(path, 'utf8')) } catch { return fallback }
}

function safeText(path, fallback = '') {
  try { return readFileSync(path, 'utf8') } catch { return fallback }
}

async function countFiles(dir, ext = '') {
  try {
    const entries = await readdir(dir)
    return ext ? entries.filter(f => f.endsWith(ext)).length : entries.length
  } catch { return 0 }
}

// ─── SSE helpers ──────────────────────────────────────────────────────────────

const clients = new Set()

function scheduleBroadcast() {
  clearTimeout(scheduleBroadcast._t)
  scheduleBroadcast._t = setTimeout(async () => {
    if (!clients.size) return
    const s = await buildState()
    const msg = `data: ${JSON.stringify(s)}\n\n`
    for (const c of clients) c.write(msg)
  }, 300)
}

// ─── State builder ─────────────────────────────────────────────────────────────

async function buildState() {
  const runLog  = safeJSON(join(STATE, 'run_log.json'))
  const stories = safeJSON(join(STATE, 'stories.json'))
  const contract= safeJSON(join(STATE, 'api_contract.json'))
  const tests   = safeJSON(join(STATE, 'test_results.json'))
  const review  = safeJSON(join(STATE, 'review.json'))
  const audit   = safeJSON(join(STATE, 'story_audit.json'))
  const active  = safeJSON(join(STATE, 'active_agent.json'), { agent: null })
  const grill   = safeJSON(join(STATE, 'grill_session.json'), { status: 'idle', messages: [] })

  const storyList  = stories.stories ?? []
  const storyCount = storyList.length

  const feComponents = await countFiles(join(ROOT, 'workspace/frontend/src/components'), '.jsx')
  const feTestFiles  = await countFiles(join(ROOT, 'workspace/frontend/src/components'), '.test.jsx')
  const beRoutes     = await countFiles(join(ROOT, 'workspace/backend/routes'), '.js')
  const beTestFiles  = await countFiles(join(ROOT, 'workspace/backend/tests'), '.js')

  const testResultMap = {}
  for (const r of (tests.results ?? [])) testResultMap[r.story_id] = r

  const reviewMap = {}
  for (const r of (review.stories ?? [])) reviewMap[r.story_id] = r

  const auditMap = {}
  for (const r of (audit.stories ?? [])) auditMap[r.story_id] = r

  const runLogStories  = runLog.stories ?? {}
  const maxIterations  = runLog.max_iterations ?? 3
  const storiesPassed  = Object.values(reviewMap).filter(r => r.passed).length
  const storiesReviewed = Object.keys(reviewMap).length
  const storiesEscalated = Object.values(runLogStories)
    .filter(s => s.iterations >= maxIterations && !s.passed).length

  const enrichedStories = storyList.map(s => ({
    ...s,
    test_result: testResultMap[s.id] ?? null,
    review:      reviewMap[s.id]     ?? null,
    audit:       auditMap[s.id]      ?? null,
    run_log:     runLogStories[s.id] ?? null,
  }))

  const feStories = storyList.filter(s => ['frontend', 'both'].includes(s.assigned_to)).length
  const beStories = storyList.filter(s => ['backend',  'both'].includes(s.assigned_to)).length

  const a = active.agent ?? ''

  function reviewerStatus() {
    if (a.includes('reviewer')) return 'active'
    if (storiesReviewed === 0) return tests.run_at ? 'ready' : 'idle'
    if (storyCount > 0 && storiesPassed === storyCount) return 'done'
    if (storiesEscalated > 0) return 'failed'
    return 'needs-rework'
  }

  function auditorStatus() {
    if (a.includes('story-auditor')) return 'active'
    const auditCount = (audit.stories ?? []).length
    if (auditCount === 0) return tests.run_at ? 'ready' : 'idle'
    if (storyCount > 0 && auditCount >= storyCount) return 'done'
    return 'needs-rework'
  }

  function status(name) {
    if (a.includes(name)) return 'active'
    switch (name) {
      case 'business-analyst': return storyCount > 0 ? 'done' : 'idle'
      case 'frontend-dev':     return feComponents > 0 ? 'done' : storyCount > 0 ? 'ready' : 'idle'
      case 'backend-dev':      return beRoutes > 0 ? 'done' : storyCount > 0 ? 'ready' : 'idle'
      case 'tester':           return tests.run_at ? (tests.all_passed ? 'done' : 'failed') : 'idle'
      case 'reviewer':         return reviewerStatus()
      case 'story-auditor':    return auditorStatus()
      default: return 'idle'
    }
  }

  const feTotalTests = tests.frontend_tests?.total  ?? 0
  const beTotalTests = tests.backend_tests?.total   ?? 0
  const fePassed     = tests.frontend_tests?.passed ?? 0
  const bePassed     = tests.backend_tests?.passed  ?? 0

  const allHistory = []
  for (const [storyId, storyLog] of Object.entries(runLogStories)) {
    for (const h of (storyLog.history ?? [])) {
      allHistory.push({ story_id: storyId, ...h })
    }
  }
  allHistory.sort((a, b) => (b.timestamp ?? '').localeCompare(a.timestamp ?? ''))

  const hasPrd = existsSync(join(STATE, 'prd.md'))

  return {
    brief:          runLog.brief ?? '',
    max_iterations: maxIterations,
    active_agent:   active.agent,
    prd: {
      loaded:  hasPrd,
      content: hasPrd ? safeText(join(STATE, 'prd.md')) : null,
    },
    grill: {
      status:   grill.status,
      messages: grill.messages,
    },
    agents: {
      'business-analyst': {
        status:    status('business-analyst'),
        stories:   storyCount,
        endpoints: contract.endpoints?.length ?? 0,
      },
      'frontend-dev': {
        status:     status('frontend-dev'),
        components: feComponents,
        tests:      feTestFiles,
        stories:    feStories,
      },
      'backend-dev': {
        status:  status('backend-dev'),
        routes:  beRoutes,
        tests:   beTestFiles,
        stories: beStories,
      },
      'tester': {
        status: status('tester'),
        passed: fePassed + bePassed,
        failed: (feTotalTests - fePassed) + (beTotalTests - bePassed),
        total:  feTotalTests + beTotalTests,
      },
      'reviewer': {
        status:         reviewerStatus(),
        stories_passed: storiesPassed,
        stories_total:  storyCount,
        escalated:      storiesEscalated,
      },
      'story-auditor': {
        status:        auditorStatus(),
        stories_done:  (audit.stories ?? []).length,
        stories_total: storyCount,
      },
    },
    stories:    enrichedStories,
    history:    allHistory,
    _raw_tests: {
      frontend_tests: tests.frontend_tests ?? null,
      backend_tests:  tests.backend_tests  ?? null,
    },
  }
}

// ─── SSE event stream ──────────────────────────────────────────────────────────

app.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()
  clients.add(res)
  req.on('close', () => clients.delete(res))
  buildState().then(s => res.write(`data: ${JSON.stringify(s)}\n\n`))
})

try { watch(STATE, { recursive: true }, scheduleBroadcast) } catch {}

app.get('/api/state', async (req, res) => res.json(await buildState()))

// ─── PRD endpoints ─────────────────────────────────────────────────────────────

app.get('/api/prd', (req, res) => {
  const path = join(STATE, 'prd.md')
  res.json({ content: existsSync(path) ? safeText(path) : null })
})

app.post('/api/prd', (req, res) => {
  const content = typeof req.body === 'string' ? req.body : req.body?.content ?? ''
  if (!content.trim()) return res.status(400).json({ error: 'PRD content is required' })
  writeFileSync(join(STATE, 'prd.md'), content)
  writeFileSync(join(STATE, 'grill_session.json'), JSON.stringify({ status: 'idle', messages: [] }, null, 2))
  scheduleBroadcast()
  res.json({ ok: true })
})

// ─── Grill session endpoints ───────────────────────────────────────────────────

app.get('/api/grill/session', (req, res) => {
  res.json(safeJSON(join(STATE, 'grill_session.json'), { status: 'idle', messages: [] }))
})

app.post('/api/grill/reset', (req, res) => {
  writeFileSync(join(STATE, 'grill_session.json'), JSON.stringify({ status: 'idle', messages: [] }, null, 2))
  scheduleBroadcast()
  res.json({ ok: true })
})

// ─── Story edit ────────────────────────────────────────────────────────────────

app.put('/api/stories/:id', (req, res) => {
  try {
    const data = safeJSON(join(STATE, 'stories.json'), { stories: [] })
    const idx = data.stories.findIndex(s => s.id === req.params.id)
    if (idx === -1) return res.status(404).json({ error: 'Story not found' })
    const allowed = ['title', 'description', 'acceptance_criteria', 'assigned_to']
    for (const k of allowed) {
      if (req.body[k] !== undefined) data.stories[idx][k] = req.body[k]
    }
    writeFileSync(join(STATE, 'stories.json'), JSON.stringify(data, null, 2))
    scheduleBroadcast()
    res.json(data.stories[idx])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ─── SPA fallback ──────────────────────────────────────────────────────────────

if (existsSync(dist)) {
  app.get('*', (req, res) => res.sendFile(join(dist, 'index.html')))
}

const PORT = process.env.PORT ?? 3002
app.listen(PORT, () => console.log(`AgentMaestro Dashboard → http://localhost:${PORT}`))
