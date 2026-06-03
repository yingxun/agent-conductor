import { Router } from 'express'
import db from '../database.js'

const router = Router()

// Returns the id as a positive integer, or null if the input is invalid.
// Rejects non-numeric strings like "abc" and partial parses like "12abc".
function parseId(raw) {
  const id = Number(raw)
  if (!Number.isInteger(id) || id < 1) return null
  return id
}

// GET /api/tasks — US001, list all tasks newest first
router.get('/', (req, res) => {
  try {
    const tasks = db.prepare('SELECT id, title, done, created_at FROM tasks ORDER BY created_at DESC').all()
    // Coerce done from SQLite integer (0/1) to boolean
    const result = tasks.map(t => ({ ...t, done: t.done === 1 }))
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tasks' })
  }
})

// POST /api/tasks — US002, create a task
router.post('/', (req, res) => {
  try {
    const { title } = req.body ?? {}

    // US006: reject empty/missing title
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'title is required' })
    }

    const stmt = db.prepare(
      "INSERT INTO tasks (title, done, created_at) VALUES (?, 0, strftime('%Y-%m-%dT%H:%M:%S.000Z', 'now'))"
    )
    const info = stmt.run(title.trim())

    const task = db.prepare('SELECT id, title, done, created_at FROM tasks WHERE id = ?').get(info.lastInsertRowid)
    res.status(201).json({ ...task, done: task.done === 1 })
  } catch (err) {
    res.status(500).json({ error: 'Failed to create task' })
  }
})

// PATCH /api/tasks/:id — US003, complete or reopen a task
router.patch('/:id', (req, res) => {
  try {
    const id = parseId(req.params.id)
    if (id === null) {
      return res.status(400).json({ error: 'id must be a positive integer' })
    }
    const { done } = req.body ?? {}

    // US006: done must be a boolean
    if (typeof done !== 'boolean') {
      return res.status(400).json({ error: 'done must be a boolean' })
    }

    // US006: 404 for non-existent task
    const existing = db.prepare('SELECT id FROM tasks WHERE id = ?').get(id)
    if (!existing) {
      return res.status(404).json({ error: 'Task not found' })
    }

    db.prepare('UPDATE tasks SET done = ? WHERE id = ?').run(done ? 1 : 0, id)
    const task = db.prepare('SELECT id, title, done, created_at FROM tasks WHERE id = ?').get(id)
    res.json({ ...task, done: task.done === 1 })
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task' })
  }
})

// DELETE /api/tasks/:id — US004, delete a task
router.delete('/:id', (req, res) => {
  try {
    const id = parseId(req.params.id)
    if (id === null) {
      return res.status(400).json({ error: 'id must be a positive integer' })
    }

    // US006: 404 for non-existent task
    const existing = db.prepare('SELECT id FROM tasks WHERE id = ?').get(id)
    if (!existing) {
      return res.status(404).json({ error: 'Task not found' })
    }

    db.prepare('DELETE FROM tasks WHERE id = ?').run(id)
    res.status(204).end()
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete task' })
  }
})

export default router
