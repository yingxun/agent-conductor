import { useState, useEffect, useCallback } from 'react'
import { getTasks, createTask, updateTask, deleteTask } from '../api/client'
import AddTaskForm from '../components/AddTaskForm'
import TaskList from '../components/TaskList'

/**
 * TodoPage — orchestrates US001-US004
 */
export default function TodoPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(null)
  const [actionError, setActionError] = useState(null)

  const loadTasks = useCallback(async () => {
    setLoading(true)
    setFetchError(null)
    try {
      const data = await getTasks()
      setTasks(data)
    } catch (err) {
      setFetchError(err.message ?? 'Failed to load tasks.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  async function handleAdd(title) {
    setActionError(null)
    const newTask = await createTask(title)
    setTasks((prev) => [newTask, ...prev])
  }

  async function handleToggle(id, done) {
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done } : t))
    )
    setActionError(null)
    try {
      const updated = await updateTask(id, { done })
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? updated : t))
      )
    } catch (err) {
      // Revert on failure
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, done: !done } : t))
      )
      setActionError(err.message ?? 'Failed to update task.')
    }
  }

  async function handleDelete(id) {
    setActionError(null)
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      setActionError(err.message ?? 'Failed to delete task.')
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-lg">
        <h1 className="mb-8 text-3xl font-bold text-gray-900 tracking-tight">
          My Tasks
        </h1>

        <section aria-label="Add a new task" className="mb-6">
          <AddTaskForm onAdd={handleAdd} />
        </section>

        {actionError && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600 border border-red-200">
            {actionError}
          </p>
        )}

        <section aria-label="Task list">
          {loading ? (
            <p className="text-center text-sm text-gray-500">Loading tasks…</p>
          ) : (
            <TaskList
              tasks={tasks}
              onToggle={handleToggle}
              onDelete={handleDelete}
              error={fetchError}
            />
          )}
        </section>
      </div>
    </main>
  )
}
