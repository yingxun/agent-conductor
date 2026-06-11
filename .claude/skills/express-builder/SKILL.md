---
name: express-builder
description: Node.js + Express + SQLite patterns for REST APIs
---

# Express Builder

## app.js — application setup

```javascript
// app.js
import express from 'express'
import cors from 'cors'
import itemsRouter from './routes/items.js'

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/items', itemsRouter)

// 404 must be last
app.use((req, res) => res.status(404).json({ error: 'Not found' }))

export default app
```

## server.js — entry point (separate from app for testability)

```javascript
// server.js
import app from './app.js'

const PORT = process.env.PORT ?? 3001
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))
```

## database.js — SQLite setup

```javascript
// database.js
import Database from 'better-sqlite3'

const db = new Database(process.env.DB_PATH ?? 'data.db')

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    name      TEXT    NOT NULL,
    done      INTEGER NOT NULL DEFAULT 0,
    created_at TEXT   NOT NULL DEFAULT (datetime('now'))
  )
`)

export default db
```

## Route template — full CRUD

```javascript
// routes/items.js
import express from 'express'
import db from '../database.js'

const router = express.Router()

// GET /api/items
router.get('/', (req, res) => {
  try {
    res.json(db.prepare('SELECT * FROM items ORDER BY id').all())
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/items
router.post('/', (req, res) => {
  const { name } = req.body ?? {}
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name is required and must be a non-empty string' })
  }
  try {
    const result = db.prepare('INSERT INTO items (name) VALUES (?)').run(name.trim())
    const item = db.prepare('SELECT * FROM items WHERE id = ?').get(result.lastInsertRowid)
    res.status(201).json(item)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/items/:id
router.patch('/:id', (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id must be a positive integer' })
  }
  const { done } = req.body ?? {}
  if (typeof done !== 'boolean') {
    return res.status(400).json({ error: 'done must be a boolean' })
  }
  try {
    const result = db.prepare('UPDATE items SET done = ? WHERE id = ?').run(done ? 1 : 0, id)
    if (result.changes === 0) return res.status(404).json({ error: 'Item not found' })
    res.json(db.prepare('SELECT * FROM items WHERE id = ?').get(id))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/items/:id
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id must be a positive integer' })
  }
  try {
    const result = db.prepare('DELETE FROM items WHERE id = ?').run(id)
    if (result.changes === 0) return res.status(404).json({ error: 'Item not found' })
    res.status(204).end()
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
```

## Input validation checklist

For every route that accepts body input:
- [ ] Is the required field present?
- [ ] Is the type correct (string, boolean, number)?
- [ ] For strings: is it non-empty after trim?
- [ ] For IDs in params: is it a positive integer?
- [ ] Return 400 immediately on invalid input before touching the DB

## package.json scripts

```json
{
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js",
    "test": "node --experimental-vm-modules node_modules/.bin/jest"
  }
}
```
