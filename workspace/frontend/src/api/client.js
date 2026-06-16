const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

// --- Clients ---

export async function getClients() {
  const res = await fetch(`${BASE}/api/v1/clients`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function getClientById(clientId) {
  const res = await fetch(`${BASE}/api/v1/clients/${clientId}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

// --- Tasks ---

export async function getTasks(userId) {
  const res = await fetch(`${BASE}/api/v1/tasks?user_id=${encodeURIComponent(userId)}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function getTaskById(taskId) {
  const res = await fetch(`${BASE}/api/v1/tasks/${taskId}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function createTask({ userId, type, submit, fields }) {
  const res = await fetch(`${BASE}/api/v1/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, type, submit, fields }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function transitionTask(taskId, { userId, action, comment, fields }) {
  const res = await fetch(`${BASE}/api/v1/tasks/${taskId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, action, comment, fields }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function deleteTask(taskId, userId) {
  const res = await fetch(`${BASE}/api/v1/tasks/${taskId}?user_id=${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error(await res.text())
  // 204 No Content — no body
}

// --- Dashboard ---

export async function getDashboardStats(userId) {
  const res = await fetch(`${BASE}/api/v1/dashboard/stats?user_id=${encodeURIComponent(userId)}`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
