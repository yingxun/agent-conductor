import { Link, useNavigate } from 'react-router-dom'

// Nav — top navigation bar with user-switcher, pending badge for bob, and "+ New Task" for alice.
// actingUser: 'alice' | 'bob'
// onSwitchUser: (userId) => void
// pendingCount: number — pending_review task count (shown for bob only)
export function Nav({ actingUser, onSwitchUser, pendingCount = 0 }) {
  const navigate = useNavigate()

  function handleSwitch(e) {
    const newUser = e.target.value
    onSwitchUser(newUser)
    // Return to dashboard when switching to avoid stale views
    navigate('/')
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-4 flex items-center gap-4">
      {/* Brand */}
      <Link to="/" className="px-1 text-lg font-semibold text-indigo-700 whitespace-nowrap">
        Ops Portal
      </Link>

      {/* Nav links */}
      <div className="flex items-center gap-4 flex-1">
        <Link
          to="/"
          className="px-1 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          Dashboard
        </Link>
        <Link
          to="/tasks"
          className="px-1 text-sm font-medium text-gray-600 hover:text-indigo-600 flex items-center gap-2"
        >
          Tasks
          {/* Pending badge — Checker only */}
          {actingUser === 'bob' && pendingCount > 0 && (
            <span className="bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full leading-none">
              {pendingCount}
            </span>
          )}
        </Link>
      </div>

      {/* + New Task — Maker (alice) only */}
      {actingUser === 'alice' && (
        <Link
          to="/tasks/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm whitespace-nowrap"
        >
          + New Task
        </Link>
      )}

      {/* User switcher */}
      <div className="flex items-center gap-2 ml-4">
        <span className="px-1 text-sm text-gray-500 whitespace-nowrap">Acting as:</span>
        <select
          value={actingUser}
          onChange={handleSwitch}
          aria-label="Switch acting user"
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="alice">Alice (Maker)</option>
          <option value="bob">Bob (Checker)</option>
        </select>
      </div>
    </nav>
  )
}
