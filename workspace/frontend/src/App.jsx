import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Nav } from './components/Nav'
import { Dashboard } from './components/Dashboard'
import { TaskList } from './components/TaskList'
import { TaskDetail } from './components/TaskDetail'
import { NewTask } from './components/NewTask'
import { getTasks } from './api/client'

// App — router root with acting user state (default: alice).
// Roles are fixed: alice = Maker, bob = Checker.
export default function App() {
  // Acting user defaults to 'alice' (Maker)
  const [actingUser, setActingUser] = useState('alice')

  // Pending count for bob's badge — fetched at app level so Nav can show it
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    // Only bob sees the pending badge
    if (actingUser !== 'bob') {
      setPendingCount(0)
      return
    }
    getTasks('bob')
      .then(tasks => {
        const count = tasks.filter(t => t.status === 'pending_review').length
        setPendingCount(count)
      })
      .catch(() => setPendingCount(0))
  }, [actingUser])

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Nav
          actingUser={actingUser}
          onSwitchUser={setActingUser}
          pendingCount={pendingCount}
        />
        <main>
          <Routes>
            <Route
              path="/"
              element={<Dashboard actingUser={actingUser} />}
            />
            <Route
              path="/tasks"
              element={<TaskList actingUser={actingUser} />}
            />
            <Route
              path="/tasks/new"
              element={
                actingUser === 'alice'
                  ? <NewTask actingUser={actingUser} />
                  : <div className="px-4 py-8 text-center"><p className="px-1 text-gray-500">Only Makers can create tasks.</p></div>
              }
            />
            <Route
              path="/tasks/:taskId"
              element={<TaskDetail actingUser={actingUser} />}
            />
            <Route
              path="*"
              element={<div className="px-4 py-8 text-center"><p className="px-1 text-gray-500">Page not found.</p></div>}
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
