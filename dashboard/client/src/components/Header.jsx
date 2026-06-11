export default function Header({ brief, storiesPassed, storyCount }) {
  const allShipped = storyCount > 0 && storiesPassed === storyCount
  const countColor = allShipped ? 'text-done' : storyCount > 0 ? 'text-active' : 'text-muted'

  return (
    <header className="flex items-center gap-4 mb-8 flex-wrap">
      <div className="text-[18px] font-bold tracking-[-0.5px]">
        ◆ Agent<span className="text-active">Maestro</span>
      </div>
      <div className="flex-1 min-w-[200px] bg-surface border border-border rounded-md px-4 py-2 text-subtle text-[13px] truncate">
        <strong className="text-body">Brief:</strong>{' '}
        {brief || <em className="text-muted">not set</em>}
      </div>
      <div className="bg-surface border border-border rounded-md px-4 py-2 text-[13px] whitespace-nowrap">
        <span className="text-muted">shipped </span>
        <span className={`font-bold ${countColor}`}>{storiesPassed ?? 0}</span>
        <span className="text-muted"> / {storyCount ?? 0}</span>
      </div>
    </header>
  )
}
