---
name: react-builder
description: React + Vite + Tailwind CSS component and page patterns
---

# React Builder

## Component template

```jsx
// src/components/TaskItem.jsx
import { useState } from 'react'

export function TaskItem({ task, onComplete, onDelete }) {
  const [loading, setLoading] = useState(false)

  async function handleComplete() {
    setLoading(true)
    try {
      await onComplete(task.id)
    } finally {
      setLoading(false)
    }
  }

  return (
    <li className="flex items-center gap-3 p-3 bg-white rounded-lg shadow-sm">
      <input
        type="checkbox"
        checked={task.done}
        onChange={handleComplete}
        disabled={loading}
        className="w-4 h-4 accent-indigo-600"
      />
      <span className={task.done ? 'line-through text-gray-400' : 'text-gray-800'}>
        {task.name}
      </span>
      <button
        onClick={() => onDelete(task.id)}
        className="ml-auto text-sm text-red-500 hover:text-red-700 disabled:opacity-50"
        disabled={loading}
      >
        Delete
      </button>
    </li>
  )
}
```

## Responsive breakpoints

Always design mobile-first:

```jsx
// Mobile: stack vertically
// Tablet (md): side-by-side
// Desktop (lg): wider layout with sidebar
<div className="flex flex-col md:flex-row lg:max-w-4xl lg:mx-auto">
```

Key breakpoints:
- `sm:` — 640px (large phone landscape)
- `md:` — 768px (tablet)
- `lg:` — 1024px (laptop)
- `xl:` — 1280px (desktop)

## Async state pattern

Every async operation needs three states:

```jsx
const [data, setData] = useState([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState(null)

useEffect(() => {
  getItems()
    .then(setData)
    .catch(err => setError(err.message))
    .finally(() => setLoading(false))
}, [])

if (loading) return <p className="text-center text-gray-500 py-8">Loading…</p>
if (error)   return <p className="text-center text-red-500 py-8">{error}</p>
if (!data.length) return <p className="text-center text-gray-400 py-8">No items yet.</p>
```

## Form pattern

```jsx
const [value, setValue] = useState('')
const [submitting, setSubmitting] = useState(false)
const [fieldError, setFieldError] = useState('')

async function handleSubmit(e) {
  e.preventDefault()
  if (!value.trim()) {
    setFieldError('This field is required')
    return
  }
  setSubmitting(true)
  setFieldError('')
  try {
    await onCreate(value.trim())
    setValue('')
  } catch (err) {
    setFieldError(err.message)
  } finally {
    setSubmitting(false)
  }
}
```

## Tailwind utility classes — quick reference

| Purpose | Classes |
|---|---|
| Primary button | `bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium disabled:opacity-50` |
| Danger button | `bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded text-sm` |
| Text input | `border border-gray-300 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500` |
| Error message | `text-sm text-red-600 mt-1` |
| Card | `bg-white rounded-lg shadow-sm border border-gray-100 p-4` |

## Spacing rules (8pt grid)

All spacing — padding, margin, gap — must be a **multiple of 8px**. Use 4px only for tight inline sub-elements (icon alignment, tiny chips).

| px | Tailwind token | Use for |
|---|---|---|
| 8 | `2` | Minimum gap between inline elements, chip padding |
| 16 | `4` | Input padding, small internal gaps, row vertical padding |
| 24 | `6` | Card internal padding, section label bottom margin |
| 32 | `8` | Large card padding, page section bottom margin |
| 40 | `10` | Arrow/icon column widths |
| 48 | `12` | Max-height constraints, large gaps |
| 64 | `16` | Deep indents (expanded content), large spacing |

**Forbidden values** (not on 8pt grid): `0.5`, `1.5`, `2.5`, `3`, `3.5`, `5`, `7`, `9` — never use these for layout spacing. Exception: `1` (4px) is the floor for **text inset padding** (see below).

### Text inset rule (4px minimum)

Every element that directly renders text must carry its own explicit horizontal padding — at least `px-1` (4px). Never rely solely on the parent container's padding to clear text from a border.

```jsx
// ✓ text element has its own px-1 inset
<div className="px-1 text-[11px] text-muted uppercase tracking-widest mb-4">Section</div>

// ✗ text relies entirely on container padding — fragile if element is moved
<div className="text-[11px] text-muted uppercase tracking-widest mb-4">Section</div>
```

This applies to: section labels, metric rows, description text, table cells (`<td>`, `<th>`), list item text, empty-state messages, and any other element whose only content is rendered text. Elements that already have `px-2` or higher (chips, buttons, inputs) satisfy the rule automatically.

For `<table>` cells use `pl-2 pr-4` — left inset `px-1` minimum plus right inter-column gap.

### Clearance rule

Any text inside a bordered container must have **at least 16px (= `4`)** of padding between the content and the border on every side. For main section cards use **24px (= `6`)** minimum.

```jsx
// ✓ correct — 24px clears the card border comfortably
<div className="bg-surface border border-border rounded-lg px-6 py-6">
  <p className="text-body">Content</p>
</div>

// ✗ wrong — text is right against the border
<div className="bg-surface border border-border rounded-lg px-2 py-1">
  <p className="text-body">Content</p>
</div>
```

### Expanded / revealed content

When content slides in below a bordered row (accordion, expandable card), always add `pt-6` so the first line of text isn't flush with the dividing border:

```jsx
{expanded && (
  <div className="px-6 pt-6 pb-8 pl-16">
    {/* content */}
  </div>
)}
```

### Divider rows (border-b items)

List items that use `border-b` as a divider need **at least `py-4` (16px)** so text doesn't crowd the line:

```jsx
// ✓ 16px breathing room above and below each divider
<div className="py-4 border-b border-border last:border-b-0">
  {item.text}
</div>
```

## Test template (Vitest + RTL)

```jsx
// src/components/TaskItem.test.jsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { TaskItem } from './TaskItem'

const task = { id: 1, name: 'Buy milk', done: false }

describe('TaskItem', () => {
  it('renders task name', () => {
    render(<TaskItem task={task} onComplete={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('Buy milk')).toBeInTheDocument()
  })

  it('calls onDelete when Delete clicked', () => {
    const onDelete = vi.fn()
    render(<TaskItem task={task} onComplete={vi.fn()} onDelete={onDelete} />)
    fireEvent.click(screen.getByText('Delete'))
    expect(onDelete).toHaveBeenCalledWith(1)
  })

  it('strikes through done tasks', () => {
    render(<TaskItem task={{ ...task, done: true }} onComplete={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('Buy milk')).toHaveClass('line-through')
  })
})
```
