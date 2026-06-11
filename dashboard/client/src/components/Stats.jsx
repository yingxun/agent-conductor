function SectionLabel({ children }) {
  return <div className="px-1 text-[11px] tracking-widest uppercase text-muted mb-4">{children}</div>
}

function StoriesCard({ agents }) {
  const count = agents?.['business-analyst']?.stories ?? 0
  return (
    <div className="bg-surface border border-border rounded-[10px] p-6">
      <SectionLabel>Stories</SectionLabel>
      <div className="px-1 text-[34px] font-bold leading-none mb-2 text-active">{count || '—'}</div>
      <div className="px-1 text-[12px] text-subtle">
        {count > 0 ? `${count} user stories written` : 'awaiting business-analyst'}
      </div>
    </div>
  )
}

function TestCard({ rawTests }) {
  const fe = rawTests?.frontend_tests
  const be = rawTests?.backend_tests
  const pct = (p, t) => t > 0 ? Math.round((p / t) * 100) : 0

  function BarRow({ label, colorClass, passed, total }) {
    return (
      <div className="flex items-center gap-4 text-[13px]">
        <span className={`px-1 w-16 ${colorClass}`}>{label}</span>
        <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-done transition-[width] duration-500"
            style={{ width: `${pct(passed ?? 0, total ?? 0)}%` }}
          />
        </div>
        <span className="px-1 w-10 text-right text-body">
          {(total ?? 0) > 0 ? `${passed}/${total}` : '—'}
        </span>
      </div>
    )
  }

  return (
    <div className="bg-surface border border-border rounded-[10px] p-6">
      <SectionLabel>Test Results</SectionLabel>
      <div className="flex flex-col gap-4">
        <BarRow label="Frontend" colorClass="text-fe" passed={fe?.passed ?? 0} total={fe?.total ?? 0} />
        <BarRow label="Backend"  colorClass="text-be" passed={be?.passed ?? 0} total={be?.total ?? 0} />
      </div>
    </div>
  )
}

function ReviewCard({ reviewer }) {
  const sp  = reviewer?.stories_passed ?? 0
  const st  = reviewer?.stories_total  ?? 0
  const esc = reviewer?.escalated ?? 0
  const allPassed = st > 0 && sp === st
  const pct = st > 0 ? (sp / st) * 100 : 0
  const color = allPassed ? 'var(--color-done)' : esc > 0 ? 'var(--color-failed)' : sp > 0 ? 'var(--color-rework)' : 'var(--color-muted)'
  const subtext = st === 0 ? 'not reviewed yet'
    : allPassed ? '✓ all stories shipped'
    : esc > 0   ? `${esc} story${esc !== 1 ? 'ies' : ''} escalated`
    : `${st - sp} pending`

  return (
    <div className="bg-surface border border-border rounded-[10px] p-6">
      <SectionLabel>Review</SectionLabel>
      <div className="flex items-baseline gap-2 mb-2 px-1">
        <span className="text-[34px] font-bold leading-none" style={{ color }}>
          {st > 0 ? sp : '—'}
        </span>
        {st > 0 && <span className="text-[15px] text-muted">/ {st} stories</span>}
      </div>
      <div className="h-2 bg-border rounded-full overflow-hidden mb-2">
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="px-1 text-[12px] text-subtle">{subtext}</div>
    </div>
  )
}

export default function Stats({ agents, rawTests }) {
  return (
    <div className="grid grid-cols-3 gap-6 mb-6">
      <StoriesCard agents={agents} />
      <TestCard rawTests={rawTests} />
      <ReviewCard reviewer={agents?.reviewer} />
    </div>
  )
}
