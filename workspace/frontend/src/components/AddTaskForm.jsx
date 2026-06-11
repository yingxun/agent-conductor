import { useState } from 'react'

/**
 * AddTaskForm — US002
 * Props:
 *   onAdd(title: string): Promise<void>  called with trimmed title on submit
 */
export default function AddTaskForm({ onAdd }) {
  const [title, setTitle] = useState('')
  const [validationError, setValidationError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setValidationError('Task title cannot be empty.')
      return
    }
    setValidationError('')
    setServerError('')
    setSubmitting(true)
    try {
      await onAdd(trimmed)
      setTitle('')
    } catch (err) {
      setServerError(err.message ?? 'Failed to add task.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Add task form"
      className="flex flex-col gap-2 sm:flex-row sm:items-start"
    >
      <div className="flex flex-col flex-1 gap-1">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (validationError) setValidationError('')
            if (serverError) setServerError('')
          }}
          placeholder="What needs to be done?"
          aria-label="New task title"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:opacity-50"
          disabled={submitting}
        />
        {validationError && (
          <p role="alert" className="text-xs text-red-600">
            {validationError}
          </p>
        )}
        {serverError && (
          <p role="alert" className="text-xs text-red-600">
            {serverError}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 transition-colors"
      >
        {submitting ? 'Adding…' : 'Add task'}
      </button>
    </form>
  )
}
