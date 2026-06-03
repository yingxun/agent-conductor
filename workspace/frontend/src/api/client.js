const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (res.status === 204) return null
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Request failed')
  return data
}

export const getTasks = () =>
  request('/api/tasks')

export const createTask = (title) =>
  request('/api/tasks', {
    method: 'POST',
    body: JSON.stringify({ title }),
  })

export const updateTask = (id, patch) =>
  request(`/api/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })

export const deleteTask = (id) =>
  request(`/api/tasks/${id}`, { method: 'DELETE' })
