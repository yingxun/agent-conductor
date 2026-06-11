const STATUS_LABELS = {
  idle: 'idle', ready: 'ready', active: 'active',
  done: 'done', failed: 'failed', 'needs-rework': 'needs rework',
}

const STATUS_TEXT = {
  idle: 'text-idle', ready: 'text-ready', active: 'text-active',
  done: 'text-done', failed: 'text-failed', 'needs-rework': 'text-rework',
}

const STATUS_DOT = {
  idle: 'bg-idle', ready: 'bg-ready', active: 'bg-active animate-glow',
  done: 'bg-done', failed: 'bg-failed', 'needs-rework': 'bg-rework',
}

const NODE_BORDER = {
  active:        'border-active shadow-[0_0_0_1px_#00c75820]',
  done:          'border-done/19',
  failed:        'border-failed/19',
  'needs-rework':'border-rework/19',
  ready:         'border-ready/19',
  idle:          'border-border',
}

function PipelineNode({ name, agent }) {
  const s = agent?.status ?? 'idle'
  return (
    <div className={`flex-shrink-0 w-[192px] bg-bg border rounded-lg p-6 transition-[border-color,box-shadow] duration-300 ${NODE_BORDER[s] ?? 'border-border'}`}>
      <div className="px-1 text-[12px] font-semibold mb-2 truncate">{name}</div>
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${STATUS_DOT[s] ?? 'bg-idle'}`} />
        <span className={`px-1 text-[12px] capitalize ${STATUS_TEXT[s] ?? 'text-idle'}`}>
          {STATUS_LABELS[s] ?? s}
        </span>
      </div>
      <NodeMetrics name={name} agent={agent} />
    </div>
  )
}

function MetricRow({ label, value, colorClass }) {
  return (
    <div className="px-1 text-[11px] text-subtle">
      {label} <span className={colorClass ?? 'text-body'}>{value ?? '—'}</span>
    </div>
  )
}

function NodeMetrics({ name, agent }) {
  if (name === 'business-analyst') return (
    <>
      <MetricRow label="stories"   value={agent?.stories} />
      <MetricRow label="endpoints" value={agent?.endpoints} />
    </>
  )
  if (name === 'frontend-dev') return (
    <>
      <MetricRow label="components" value={agent?.components} />
      <MetricRow label="stories"    value={agent?.stories} colorClass="text-fe" />
    </>
  )
  if (name === 'backend-dev') return (
    <>
      <MetricRow label="routes"  value={agent?.routes} />
      <MetricRow label="stories" value={agent?.stories} colorClass="text-be" />
    </>
  )
  if (name === 'tester') {
    const failed = agent?.failed ?? 0
    return (
      <>
        <MetricRow label="passed" value={agent?.passed} />
        <div className="px-1 text-[11px] text-subtle">
          failed <span className={failed > 0 ? 'text-failed' : 'text-body'}>{failed > 0 ? failed : '—'}</span>
        </div>
      </>
    )
  }
  if (name === 'reviewer') {
    const sp  = agent?.stories_passed ?? 0
    const st  = agent?.stories_total  ?? 0
    const esc = agent?.escalated ?? 0
    return (
      <>
        <MetricRow label="passed" value={st > 0 ? `${sp}/${st}` : '—'} />
        {esc > 0 && <div className="px-1 text-[11px] text-failed">⚑ {esc} escalated</div>}
      </>
    )
  }
  if (name === 'story-auditor') {
    const sd = agent?.stories_done  ?? 0
    const st = agent?.stories_total ?? 0
    return <MetricRow label="audited" value={st > 0 ? `${sd}/${st}` : '—'} />
  }
  return null
}

const ForkArrow = () => (
  <div className="flex items-center justify-center text-muted text-base h-16">→</div>
)

export default function Pipeline({ agents = {} }) {
  return (
    <div className="bg-surface border border-border rounded-[10px] px-8 py-6 mb-6">
      <div className="px-1 text-[11px] tracking-widest uppercase text-muted mb-6">Pipeline</div>
      <div className="flex items-center overflow-x-auto pb-2">
        <PipelineNode name="business-analyst" agent={agents['business-analyst']} />
        <div className="flex-shrink-0 flex flex-col gap-4 w-12">
          <ForkArrow /><ForkArrow />
        </div>
        <div className="flex flex-col gap-4 flex-shrink-0">
          <PipelineNode name="frontend-dev" agent={agents['frontend-dev']} />
          <PipelineNode name="backend-dev"  agent={agents['backend-dev']} />
        </div>
        <div className="flex-shrink-0 flex flex-col gap-4 w-12">
          <ForkArrow /><ForkArrow />
        </div>
        <PipelineNode name="tester" agent={agents['tester']} />
        <div className="flex-shrink-0 flex flex-col gap-4 w-12">
          <ForkArrow /><ForkArrow />
        </div>
        <div className="flex flex-col gap-4 flex-shrink-0">
          <PipelineNode name="reviewer"      agent={agents['reviewer']} />
          <PipelineNode name="story-auditor" agent={agents['story-auditor']} />
        </div>
      </div>
    </div>
  )
}
