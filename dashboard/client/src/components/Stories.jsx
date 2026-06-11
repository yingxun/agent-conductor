import { useState } from 'react'
import EditForm from './EditForm'

/* ── chips ──────────────────────────────────────────────── */

const ASSIGNED_CLS = {
  frontend: 'text-fe border border-fe/40',
  backend:  'text-be border border-be/40',
  both:     'text-both border border-both/40',
}

function AssignedChip({ assigned }) {
  const cls = ASSIGNED_CLS[assigned] ?? 'text-muted border border-border'
  return (
    <span className={`text-[11px] px-2 py-1 rounded-full uppercase tracking-[0.06em] ${cls}`}>
      {assigned}
    </span>
  )
}

function TestChip({ testResult }) {
  if (!testResult) return (
    <span className="text-[11px] px-2 py-1 rounded-full border border-border text-muted">pending</span>
  )
  return testResult.passed
    ? <span className="text-[11px] px-2 py-1 rounded-full border border-done/33 text-done">✓ pass</span>
    : <span className="text-[11px] px-2 py-1 rounded-full border border-failed/33 text-failed">✗ fail</span>
}

function ReviewChip({ review, runLog, maxIterations }) {
  if (!review) return <span className="text-[11px] font-bold px-2 py-1 rounded-full border border-border text-muted">—</span>

  const { score, passed, pr_url, iteration } = review
  const iterations = runLog?.iterations ?? 0
  const escalated = iterations >= maxIterations && !passed
  const cls = passed ? 'border-done/33 text-done'
    : escalated ? 'border-failed/33 text-failed'
    : 'border-rework/33 text-rework'

  return (
    <div className="flex items-center gap-2">
      <span className={`text-[11px] font-bold px-2 py-1 rounded-full border ${cls}`}>
        {score}
        {!passed && iteration > 0 && (
          <span className="text-[10px] opacity-70"> iter {iteration}/{maxIterations}</span>
        )}
        {escalated && ' ⚑'}
      </span>
      {pr_url && (
        <a href={pr_url} target="_blank" rel="noopener"
          className="text-[11px] text-active no-underline px-2 py-1 border border-active/40 rounded">
          ↗ PR
        </a>
      )}
    </div>
  )
}

/* ── expanded sections ──────────────────────────────────── */

function BodyLabel({ children }) {
  return <div className="px-1 text-[11px] text-muted uppercase tracking-[0.08em] mb-2">{children}</div>
}

function DimBar({ label, score }) {
  const color = score >= 9 ? 'var(--color-done)' : score >= 7 ? 'var(--color-rework)' : 'var(--color-failed)'
  return (
    <div className="flex items-center justify-between text-[11px] text-subtle mb-2 px-1">
      <span className="w-32">{label}</span>
      <div className="flex-1 h-2 bg-border rounded-full overflow-hidden mx-4">
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${(score / 10) * 100}%`, background: color }} />
      </div>
      <span className="w-6 text-right text-body">{score}</span>
    </div>
  )
}

const DIMS = [
  { key: 'correctness',    label: 'Correctness' },
  { key: 'code_quality',   label: 'Code Quality' },
  { key: 'error_handling', label: 'Error Handling' },
  { key: 'test_coverage',  label: 'Test Coverage' },
  { key: 'security',       label: 'Security' },
]

function ReviewSection({ review, runLog, maxIterations }) {
  if (!review) return null
  const { score, passed, iteration, dimension_scores, required_changes } = review
  const escalated = (runLog?.iterations ?? 0) >= maxIterations && !passed
  const scoreColor = score >= 9 ? 'var(--color-done)' : score >= 7 ? 'var(--color-rework)' : 'var(--color-failed)'

  return (
    <div className="mb-4">
      <BodyLabel>
        Review{iteration > 0 ? ` — iter ${iteration}/${maxIterations}` : ''}
      </BodyLabel>
      <div className="flex items-center gap-2 mb-2 px-1">
        <span className="text-[24px] font-bold leading-none" style={{ color: scoreColor }}>{score}</span>
        <span className="text-[11px] text-muted">
          /10{passed ? ' — ✓ shipped' : escalated ? ' — ⚑ escalated' : ''}
        </span>
      </div>
      {dimension_scores && (
        <div className="mb-4">
          {DIMS.map(d => dimension_scores[d.key] != null && (
            <DimBar key={d.key} label={d.label} score={dimension_scores[d.key]} />
          ))}
        </div>
      )}
      {required_changes?.length > 0 && (
        <div>
          <BodyLabel>Required Changes</BodyLabel>
          {required_changes.map((c, i) => (
            <div key={i} className="text-[11px] text-subtle py-4 border-b border-border last:border-b-0">
              <span className="text-active">{c.file}{c.line ? `:${c.line}` : ''}</span>
              <div className="mt-2">{c.issue}</div>
              {c.required_fix && (
                <div className="mt-2 text-[11px] text-body bg-bg px-4 py-2 rounded">{c.required_fix}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function AuditSection({ audit }) {
  if (!audit) return null
  const { scores, gaps, suggestions } = audit

  return (
    <div className="mb-4">
      <BodyLabel>Story Audit — Suggested Improvements</BodyLabel>
      {scores && (
        <div className="flex gap-4 mb-4 px-1">
          {[['Clarity', scores.clarity], ['Detail', scores.detail], ['TDD', scores.tdd], ['Overall', scores.overall]].map(([k, v]) => (
            <span key={k} className="text-[11px] text-subtle">
              {k} <strong className="text-body">{v}</strong>
            </span>
          ))}
        </div>
      )}
      {gaps?.length > 0 && (
        <div className="mb-4">
          <div className="px-1 text-[11px] text-muted mb-2">Gaps</div>
          {gaps.map((g, i) => (
            <div key={i} className="flex gap-2 text-[12px] text-subtle py-1">
              <span className="text-muted flex-shrink-0">◦</span>
              <span>{g}</span>
            </div>
          ))}
        </div>
      )}
      {suggestions?.length > 0 && (
        <div>
          <div className="px-1 text-[11px] text-muted mb-2">Suggestions</div>
          {suggestions.map((s, i) => (
            <div key={i} className="flex gap-2 text-[12px] text-subtle py-1">
              <span className="text-rework flex-shrink-0">→</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ACList({ criteria, testResult }) {
  if (!criteria?.length) return <span className="px-1 text-muted text-[12px]">No criteria defined.</span>
  return (
    <div className="flex flex-col gap-2">
      {criteria.map((c, i) => {
        const icon  = !testResult ? '○' : testResult.passed ? '✓' : '✗'
        const color = !testResult ? 'text-muted' : testResult.passed ? 'text-done' : 'text-failed'
        return (
          <div key={i} className="flex items-start gap-2 text-[13px] leading-relaxed">
            <span className={`flex-shrink-0 mt-1 ${color}`}>{icon}</span>
            <span className="text-subtle">{c}</span>
          </div>
        )
      })}
    </div>
  )
}

function TestResultBox({ testResult }) {
  if (!testResult) return (
    <div className="bg-bg border border-border rounded px-6 py-4 text-[12px] text-muted">
      No test results yet.
    </div>
  )
  if (testResult.passed) return (
    <div className="bg-bg border border-border rounded px-6 py-4 text-[12px] text-done">
      ✓ All acceptance criteria verified
    </div>
  )
  return (
    <div className="bg-bg border border-border rounded px-6 py-4 text-[12px] text-failed">
      ✗ Story failed
      {testResult.failures?.map((f, i) => (
        <div key={i} className="text-[11px] pl-4 mt-2">✗ {f}</div>
      ))}
    </div>
  )
}

/* ── story card ──────────────────────────────────────────── */

function StoryCard({ story, expanded, editing, onToggle, onEdit, onSaved, onCancelEdit, maxIterations }) {
  const escalated = (story.run_log?.iterations ?? 0) >= maxIterations && !story.run_log?.passed
  const showAudit = escalated && story.audit

  return (
    <div className="border-b border-border">
      <div
        onClick={editing ? undefined : onToggle}
        className={`flex items-center gap-4 px-6 py-4 select-none transition-colors ${editing ? 'cursor-default' : 'cursor-pointer hover:bg-surface2'}`}
      >
        <span className="text-[10px] text-muted w-4 flex-shrink-0 transition-transform duration-200"
          style={{ transform: expanded ? 'rotate(90deg)' : 'none' }}>▶</span>
        <span className="text-[11px] font-bold text-muted bg-surface2 border border-border rounded px-2 py-1 flex-shrink-0 tracking-[0.05em]">
          {story.id}
        </span>
        <span className="flex-1 text-[14px] text-body truncate">{story.title}</span>
        <div className="flex items-center gap-2 flex-shrink-0">
          <AssignedChip assigned={story.assigned_to} />
          <TestChip testResult={story.test_result} />
          <ReviewChip review={story.review} runLog={story.run_log} maxIterations={maxIterations} />
        </div>
        <button
          onClick={e => { e.stopPropagation(); onEdit() }}
          className="bg-transparent border border-border rounded text-subtle cursor-pointer font-[inherit] text-[11px] px-4 py-2 flex-shrink-0 hover:text-body transition-colors"
        >Edit</button>
      </div>

      {expanded && !editing && (
        <div className="px-6 pt-6 pb-8 pl-16">
          <div className="mb-4">
            <BodyLabel>Description</BodyLabel>
            <div className="px-1 text-[13px] text-subtle leading-relaxed">{story.description}</div>
          </div>
          <div className="mb-4">
            <BodyLabel>Acceptance Criteria</BodyLabel>
            <ACList criteria={story.acceptance_criteria} testResult={story.test_result} />
          </div>
          <div className="mb-4">
            <BodyLabel>Test Result</BodyLabel>
            <TestResultBox testResult={story.test_result} />
          </div>
          {story.review && (
            <ReviewSection review={story.review} runLog={story.run_log} maxIterations={maxIterations} />
          )}
          {showAudit && (
            <AuditSection audit={story.audit} />
          )}
        </div>
      )}

      {editing && (
        <EditForm story={story} onSave={onSaved} onCancel={onCancelEdit} />
      )}
    </div>
  )
}

/* ── stories list ────────────────────────────────────────── */

const FILTERS = ['all', 'frontend', 'backend', 'both']
const FILTER_ACTIVE_CLS = {
  frontend: 'bg-fe border-fe text-white',
  backend:  'bg-be border-be text-white',
  both:     'bg-both border-both text-white',
}

export default function Stories({ stories = [], maxIterations = 3 }) {
  const [filter, setFilter]       = useState('all')
  const [expanded, setExpanded]   = useState(new Set())
  const [editingId, setEditingId] = useState(null)
  const [localStories, setLocalStories] = useState(null)

  const displayed = localStories ?? stories

  function toggle(id) {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function startEdit(id) {
    if (editingId && editingId !== id) setEditingId(null)
    setEditingId(id)
    setExpanded(prev => new Set([...prev, id]))
  }

  function handleSaved(id, updates) {
    setEditingId(null)
    setExpanded(prev => new Set([...prev, id]))
    setLocalStories(prev => (prev ?? stories).map(s => s.id === id ? { ...s, ...updates } : s))
  }

  const filtered = filter === 'all' ? displayed : displayed.filter(s => s.assigned_to === filter)

  return (
    <div className="bg-surface border border-border rounded-[10px] overflow-hidden mb-8">
      <div className="flex items-center gap-4 px-6 py-4 border-b border-border flex-wrap">
        <div className="px-1 text-[11px] tracking-widest uppercase text-muted">Stories</div>
        <div className="flex gap-2">
          {FILTERS.map(f => {
            const isActive = filter === f
            const activeCls = isActive
              ? (f === 'all' ? 'bg-active border-active text-white' : FILTER_ACTIVE_CLS[f] ?? 'bg-active border-active text-white')
              : 'bg-transparent border-border text-subtle hover:text-body'
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`border rounded font-[inherit] text-[11px] px-4 py-2 cursor-pointer tracking-[0.03em] transition-colors ${activeCls}`}
              >
                {f}
              </button>
            )
          })}
        </div>
        <span className="ml-auto text-[12px] text-muted">
          {displayed.length > 0 ? `${filtered.length} of ${displayed.length}` : ''}
        </span>
      </div>

      {!displayed.length ? (
        <div className="px-4 py-12 text-center text-muted text-[13px]">
          No stories yet — run business-analyst first.
        </div>
      ) : filtered.length === 0 ? (
        <div className="px-4 py-12 text-center text-muted text-[13px]">
          No stories match this filter.
        </div>
      ) : (
        filtered.map(story => (
          <StoryCard
            key={story.id}
            story={story}
            expanded={expanded.has(story.id)}
            editing={editingId === story.id}
            maxIterations={maxIterations}
            onToggle={() => toggle(story.id)}
            onEdit={() => startEdit(story.id)}
            onSaved={updates => handleSaved(story.id, updates)}
            onCancelEdit={() => setEditingId(null)}
          />
        ))
      )}
    </div>
  )
}
