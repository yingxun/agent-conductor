---
name: test-writer
description: Vitest + React Testing Library and Jest + Supertest patterns
---

# Test Writer

## Frontend — Vitest + React Testing Library

### vitest.config.js
```javascript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test-setup.js',
  },
})
```

### src/test-setup.js
```javascript
import '@testing-library/jest-dom'
```

### Component test template

```javascript
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { TaskList } from './TaskList'
import * as client from '../api/client'

vi.mock('../api/client')

describe('TaskList', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('shows loading state initially', () => {
    client.getItems.mockReturnValue(new Promise(() => {})) // never resolves
    render(<TaskList />)
    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })

  it('renders tasks after load', async () => {
    client.getItems.mockResolvedValue([
      { id: 1, name: 'Buy milk', done: false }
    ])
    render(<TaskList />)
    await waitFor(() => expect(screen.getByText('Buy milk')).toBeInTheDocument())
  })

  it('shows empty state when no tasks', async () => {
    client.getItems.mockResolvedValue([])
    render(<TaskList />)
    await waitFor(() => expect(screen.getByText(/no items/i)).toBeInTheDocument())
  })

  it('shows error message on fetch failure', async () => {
    client.getItems.mockRejectedValue(new Error('Server error'))
    render(<TaskList />)
    await waitFor(() => expect(screen.getByText('Server error')).toBeInTheDocument())
  })
})
```

### What to test per component

| Component type | Required test cases |
|---|---|
| List component | loading state, empty state, populated state, error state |
| Form component | validation error on empty submit, successful submit clears form, submit error shown |
| Item component | renders data, interactive states (hover, disabled), event callbacks called with right args |

## Backend — Jest + Supertest

### jest.config.js
```javascript
export default {
  testEnvironment: 'node',
  transform: {},
  extensionsToTreatAsEsm: ['.js'],
}
```

### package.json test command
```json
"test": "node --experimental-vm-modules node_modules/.bin/jest"
```

### Route test template

```javascript
// tests/items.test.js
import request from 'supertest'
import app from '../app.js'
import db from '../database.js'

beforeEach(() => {
  db.exec('DELETE FROM items')
})

describe('POST /api/items', () => {
  it('creates an item and returns 201', async () => {
    const res = await request(app)
      .post('/api/items')
      .send({ name: 'Buy milk' })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ name: 'Buy milk', done: 0 })
    expect(res.body.id).toBeGreaterThan(0)
  })

  it('returns 400 when name is missing', async () => {
    const res = await request(app).post('/api/items').send({})
    expect(res.status).toBe(400)
    expect(res.body.error).toBeTruthy()
  })

  it('returns 400 when name is empty string', async () => {
    const res = await request(app).post('/api/items').send({ name: '   ' })
    expect(res.status).toBe(400)
  })
})

describe('DELETE /api/items/:id', () => {
  it('returns 204 on success', async () => {
    const create = await request(app).post('/api/items').send({ name: 'Task' })
    const res = await request(app).delete(`/api/items/${create.body.id}`)
    expect(res.status).toBe(204)
  })

  it('returns 404 for non-existent id', async () => {
    const res = await request(app).delete('/api/items/999999')
    expect(res.status).toBe(404)
  })
})
```

### What to test per endpoint

| HTTP method | Required test cases |
|---|---|
| GET (list) | returns 200 + array (empty and populated) |
| GET (single) | returns 200 + object, 404 for missing id |
| POST | 201 on valid input, 400 on missing required field, 400 on wrong type |
| PATCH | 200 on valid update, 400 on invalid field value, 404 for missing id |
| DELETE | 204 on success, 404 for missing id |

## Coverage targets

- Frontend: >80% branch coverage on components
- Backend: 100% of endpoints covered, happy + error paths
