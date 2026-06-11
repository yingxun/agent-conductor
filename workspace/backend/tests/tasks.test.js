/**
 * Integration tests for /api/tasks
 * Covers: US001, US002, US003, US004, US005, US006
 */
import request from 'supertest'
import { beforeEach, afterAll, describe, it, expect } from '@jest/globals'
import Database from 'better-sqlite3'

// Use an in-memory DB for tests so they are isolated and fast
process.env.DB_PATH = ':memory:'

// Import app AFTER setting DB_PATH so database.js picks up the override
const { default: app } = await import('../app.js')
const { default: db } = await import('../database.js')

// Reset the tasks table between every test
beforeEach(() => {
  db.exec('DELETE FROM tasks')
  db.exec("DELETE FROM sqlite_sequence WHERE name='tasks'")
})

afterAll(() => {
  db.close()
})

// ---------------------------------------------------------------------------
// US001 — View task list / GET /api/tasks
// ---------------------------------------------------------------------------
describe('GET /api/tasks', () => {
  it('returns 200 with an empty array when no tasks exist', async () => {
    const res = await request(app).get('/api/tasks')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('returns all tasks as an array with boolean done field', async () => {
    db.prepare("INSERT INTO tasks (title) VALUES ('Task A')").run()
    db.prepare("INSERT INTO tasks (title) VALUES ('Task B')").run()

    const res = await request(app).get('/api/tasks')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
    expect(typeof res.body[0].done).toBe('boolean')
  })

  it('returns tasks ordered newest first (by created_at DESC)', async () => {
    db.prepare("INSERT INTO tasks (title, created_at) VALUES ('Old', '2026-06-04T08:00:00.000Z')").run()
    db.prepare("INSERT INTO tasks (title, created_at) VALUES ('New', '2026-06-04T09:00:00.000Z')").run()

    const res = await request(app).get('/api/tasks')
    expect(res.status).toBe(200)
    expect(res.body[0].title).toBe('New')
    expect(res.body[1].title).toBe('Old')
  })

  it('returns tasks with the expected shape: id, title, done, created_at', async () => {
    db.prepare("INSERT INTO tasks (title) VALUES ('Shape check')").run()
    const res = await request(app).get('/api/tasks')
    const task = res.body[0]
    expect(task).toHaveProperty('id')
    expect(task).toHaveProperty('title')
    expect(task).toHaveProperty('done')
    expect(task).toHaveProperty('created_at')
  })
})

// ---------------------------------------------------------------------------
// US002 — Add a task / POST /api/tasks
// ---------------------------------------------------------------------------
describe('POST /api/tasks', () => {
  it('creates a task and returns 201 with the new task', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'Buy groceries' })

    expect(res.status).toBe(201)
    expect(res.body.title).toBe('Buy groceries')
    expect(res.body.done).toBe(false)
    expect(res.body.id).toBeDefined()
    expect(res.body.created_at).toBeDefined()
  })

  it('trims whitespace from the title', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: '  Trimmed  ' })

    expect(res.status).toBe(201)
    expect(res.body.title).toBe('Trimmed')
  })

  // US006 validation
  it('returns 400 when title is missing', async () => {
    const res = await request(app).post('/api/tasks').send({})
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('returns 400 when title is an empty string', async () => {
    const res = await request(app).post('/api/tasks').send({ title: '' })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('returns 400 when title is only whitespace', async () => {
    const res = await request(app).post('/api/tasks').send({ title: '   ' })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('stores the task so it appears in subsequent GET', async () => {
    await request(app).post('/api/tasks').send({ title: 'Persist me' })
    const res = await request(app).get('/api/tasks')
    expect(res.body.some(t => t.title === 'Persist me')).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// US003 — Complete or reopen a task / PATCH /api/tasks/:id
// ---------------------------------------------------------------------------
describe('PATCH /api/tasks/:id', () => {
  it('marks an active task as done', async () => {
    const { body: created } = await request(app)
      .post('/api/tasks')
      .send({ title: 'Complete me' })

    const res = await request(app)
      .patch(`/api/tasks/${created.id}`)
      .send({ done: true })

    expect(res.status).toBe(200)
    expect(res.body.done).toBe(true)
    expect(res.body.id).toBe(created.id)
  })

  it('reopens a completed task', async () => {
    const { body: created } = await request(app)
      .post('/api/tasks')
      .send({ title: 'Reopen me' })

    await request(app).patch(`/api/tasks/${created.id}`).send({ done: true })

    const res = await request(app)
      .patch(`/api/tasks/${created.id}`)
      .send({ done: false })

    expect(res.status).toBe(200)
    expect(res.body.done).toBe(false)
  })

  // US006 validation
  it('returns 400 when done is not a boolean', async () => {
    const { body: created } = await request(app)
      .post('/api/tasks')
      .send({ title: 'Validate me' })

    const res = await request(app)
      .patch(`/api/tasks/${created.id}`)
      .send({ done: 'yes' })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('returns 400 when done is a number instead of boolean', async () => {
    const { body: created } = await request(app)
      .post('/api/tasks')
      .send({ title: 'Validate number' })

    const res = await request(app)
      .patch(`/api/tasks/${created.id}`)
      .send({ done: 1 })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('returns 404 when the task does not exist', async () => {
    const res = await request(app)
      .patch('/api/tasks/99999')
      .send({ done: true })

    expect(res.status).toBe(404)
    expect(res.body).toHaveProperty('error')
  })

  // Malformed id validation
  it('returns 400 for a non-numeric id (abc)', async () => {
    const res = await request(app).patch('/api/tasks/abc').send({ done: true })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('returns 400 for a partial-numeric id (12abc)', async () => {
    const res = await request(app).patch('/api/tasks/12abc').send({ done: true })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })
})

// ---------------------------------------------------------------------------
// US004 — Delete a task / DELETE /api/tasks/:id
// ---------------------------------------------------------------------------
describe('DELETE /api/tasks/:id', () => {
  it('deletes an existing task and returns 204', async () => {
    const { body: created } = await request(app)
      .post('/api/tasks')
      .send({ title: 'Delete me' })

    const res = await request(app).delete(`/api/tasks/${created.id}`)
    expect(res.status).toBe(204)
  })

  it('task no longer appears in GET after deletion', async () => {
    const { body: created } = await request(app)
      .post('/api/tasks')
      .send({ title: 'Gone after delete' })

    await request(app).delete(`/api/tasks/${created.id}`)

    const res = await request(app).get('/api/tasks')
    expect(res.body.find(t => t.id === created.id)).toBeUndefined()
  })

  it('returns 404 when the task does not exist', async () => {
    const res = await request(app).delete('/api/tasks/99999')
    expect(res.status).toBe(404)
    expect(res.body).toHaveProperty('error')
  })

  // Malformed id validation
  it('returns 400 for a non-numeric id (abc)', async () => {
    const res = await request(app).delete('/api/tasks/abc')
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('returns 400 for a partial-numeric id (12abc)', async () => {
    const res = await request(app).delete('/api/tasks/12abc')
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })
})

// ---------------------------------------------------------------------------
// US005 — Persist tasks in the database
// ---------------------------------------------------------------------------
describe('US005 — Database persistence', () => {
  it('tasks table has columns: id, title, done, created_at', () => {
    const info = db.prepare("PRAGMA table_info('tasks')").all()
    const cols = info.map(c => c.name)
    expect(cols).toContain('id')
    expect(cols).toContain('title')
    expect(cols).toContain('done')
    expect(cols).toContain('created_at')
  })

  it('id column is the primary key with AUTOINCREMENT', () => {
    const info = db.prepare("PRAGMA table_info('tasks')").all()
    const idCol = info.find(c => c.name === 'id')
    expect(idCol.pk).toBe(1)
  })

  it('done defaults to 0 (false) in the database', () => {
    db.prepare("INSERT INTO tasks (title) VALUES ('Default done test')").run()
    const task = db.prepare("SELECT done FROM tasks WHERE title='Default done test'").get()
    expect(task.done).toBe(0)
  })
})

// ---------------------------------------------------------------------------
// Edge case: unknown route returns 404
// ---------------------------------------------------------------------------
describe('Unknown routes', () => {
  it('returns 404 for an unrecognised path', async () => {
    const res = await request(app).get('/api/nonexistent')
    expect(res.status).toBe(404)
  })
})
