import TaskItem from './TaskItem'

/**
 * TaskList — US001
 * Props:
 *   tasks: Array<{ id, title, done }>
 *   onToggle(id, done): Promise<void>
 *   onDelete(id): Promise<void>
 *   error: string | null
 */
export default function TaskList({ tasks, onToggle, onDelete, error }) {
  if (error) {
    return (
      <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 border border-red-200">
        {error}
      </p>
    )
  }

  if (tasks.length === 0) {
    return (
      <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500 border border-dashed border-gray-200">
        No tasks yet. Add one above to get started!
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-2" aria-label="Task list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}
