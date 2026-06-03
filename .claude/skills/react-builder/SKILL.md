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
