export default function History({ history }) {
  return (
    <div className="bg-surface border border-border rounded-[10px] px-6 py-6 mb-6">
      <div className="px-1 text-[11px] tracking-widest uppercase text-muted mb-4">Review History</div>
      {!history?.length ? (
        <div className="px-1 text-muted text-[12px] text-center py-5">
          No review iterations completed yet.
        </div>
      ) : (
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <tr>
              {['Story', 'Iter', 'Score', 'Passed', 'When'].map(h => (
                <th key={h} className="text-left text-muted font-medium pl-1 pr-4 pb-4 border-b border-border">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {history.map((r, i) => (
              <tr key={i}>
                <td className="pl-1 pr-4 pt-4">
                  <span className="text-[11px] font-bold text-muted bg-surface2 border border-border rounded px-2 py-1 tracking-[0.05em]">
                    {r.story_id}
                  </span>
                </td>
                <td className="pl-1 pr-4 pt-4 font-semibold text-body">#{r.iteration}</td>
                <td className="pl-1 pr-4 pt-4">
                  <span style={{ color: r.score >= 9 ? 'var(--color-done)' : r.score >= 7 ? 'var(--color-rework)' : 'var(--color-failed)' }}>
                    {r.score ?? '—'}
                  </span>
                </td>
                <td className="pl-1 pr-4 pt-4">
                  <span className={`inline-block px-2 py-1 rounded-full text-[11px] ${r.passed ? 'bg-done/15 text-done' : 'bg-failed/15 text-failed'}`}>
                    {r.passed ? 'yes' : 'no'}
                  </span>
                </td>
                <td className="pl-1 pr-4 pt-4 text-subtle">
                  {r.timestamp ? new Date(r.timestamp).toLocaleString() : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
