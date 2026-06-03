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

export const getItems  = ()           => request('/api/items')
export const createItem = (name)      => request('/api/items', { method: 'POST', body: JSON.stringify({ name }) })
export const updateItem = (id, patch) => request(`/api/items/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
export const deleteItem = (id)        => request(`/api/items/${id}`, { method: 'DELETE' })
