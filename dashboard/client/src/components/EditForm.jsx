import { useState } from 'react'

const inputCls = 'w-full bg-bg border border-border rounded text-body font-[inherit] text-[13px] px-4 py-2 outline-none'

export default function EditForm({ story, onSave, onCancel }) {
  const [title, setTitle]       = useState(story.title ?? '')
  const [desc, setDesc]         = useState(story.description ?? '')
  const [assigned, setAssigned] = useState(story.assigned_to ?? 'frontend')
  const [criteria, setCriteria] = useState(story.acceptance_criteria ?? [])
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  function updateAC(i, val) {
    setCriteria(prev => prev.map((c, idx) => idx === i ? val : c))
  }
  function removeAC(i) {
    setCriteria(prev => prev.filter((_, idx) => idx !== i))
  }
  function addAC() {
    setCriteria(prev => [...prev, ''])
  }

  async function handleSave() {
    const trimmed = criteria.map(c => c.trim()).filter(Boolean)
    if (!title.trim()) { setError('Title is required'); return }
    if (!trimmed.length) { setError('At least one acceptance criterion is required'); return }
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/stories/${encodeURIComponent(story.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), description: desc.trim(), acceptance_criteria: trimmed, assigned_to: assigned }),
      })
      if (!res.ok) throw new Error((await res.json()).error ?? 'Save failed')
      onSave({ title: title.trim(), description: desc.trim(), acceptance_criteria: trimmed, assigned_to: assigned })
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <div className="px-6 py-6 bg-surface2 border-t border-border">
      <div className="mb-4">
        <div className="text-[11px] text-muted uppercase tracking-wider mb-2">Title</div>
        <input className={inputCls} value={title} onChange={e => setTitle(e.target.value)} />
      </div>
      <div className="mb-4">
        <div className="text-[11px] text-muted uppercase tracking-wider mb-2">Description</div>
        <textarea className={`${inputCls} resize-y min-h-16 leading-relaxed`} rows={3} value={desc} onChange={e => setDesc(e.target.value)} />
      </div>
      <div className="mb-4">
        <div className="text-[11px] text-muted uppercase tracking-wider mb-2">Assigned To</div>
        <select className={`${inputCls} cursor-pointer`} value={assigned} onChange={e => setAssigned(e.target.value)}>
          <option value="frontend">frontend</option>
          <option value="backend">backend</option>
          <option value="both">both</option>
        </select>
      </div>
      <div className="mb-4">
        <div className="text-[11px] text-muted uppercase tracking-wider mb-2">Acceptance Criteria</div>
        <div className="flex flex-col gap-2 mb-2">
          {criteria.map((c, i) => (
            <div key={i} className="flex gap-2 items-start">
              <textarea
                className="flex-1 bg-bg border border-border rounded text-body font-[inherit] text-[12px] px-4 py-2 outline-none resize-none leading-relaxed"
                rows={2} value={c} onChange={e => updateAC(i, e.target.value)}
              />
              <button
                onClick={() => removeAC(i)}
                className="bg-transparent border border-border rounded text-muted cursor-pointer text-[13px] px-2 py-2 flex-shrink-0 hover:text-failed transition-colors"
              >×</button>
            </div>
          ))}
        </div>
        <button
          onClick={addAC}
          className="bg-transparent border border-dashed border-border rounded text-muted cursor-pointer font-[inherit] text-[11px] px-4 py-2 hover:text-subtle transition-colors"
        >+ Add criterion</button>
      </div>
      <div className="flex gap-2 mt-4 items-center">
        <button
          onClick={handleSave} disabled={saving}
          className="bg-active border-0 rounded text-white cursor-pointer font-[inherit] text-[12px] font-semibold px-6 py-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        <button
          onClick={onCancel}
          className="bg-transparent border border-border rounded text-subtle cursor-pointer font-[inherit] text-[12px] px-4 py-2 hover:text-body transition-colors"
        >Cancel</button>
        {error && <span className="text-[12px] text-failed">{error}</span>}
      </div>
    </div>
  )
}
