import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { Nav } from './Nav'

function LocationDisplay() {
  return <div data-testid="location">{useLocation().pathname}</div>
}

// Wrap in MemoryRouter for Link components
function renderNav(props) {
  return render(
    <MemoryRouter>
      <Nav {...props} />
    </MemoryRouter>
  )
}

describe('Nav', () => {
  it('defaults to showing Alice as acting user', () => {
    renderNav({ actingUser: 'alice', onSwitchUser: vi.fn() })
    expect(screen.getByDisplayValue('Alice (Maker)')).toBeInTheDocument()
  })

  it('shows + New Task link when acting as alice', () => {
    renderNav({ actingUser: 'alice', onSwitchUser: vi.fn() })
    expect(screen.getByText('+ New Task')).toBeInTheDocument()
  })

  it('does not show + New Task link when acting as bob', () => {
    renderNav({ actingUser: 'bob', onSwitchUser: vi.fn() })
    expect(screen.queryByText('+ New Task')).not.toBeInTheDocument()
  })

  it('calls onSwitchUser when user selection changes', () => {
    const onSwitchUser = vi.fn()
    renderNav({ actingUser: 'alice', onSwitchUser })
    const select = screen.getByLabelText('Switch acting user')
    fireEvent.change(select, { target: { value: 'bob' } })
    expect(onSwitchUser).toHaveBeenCalledWith('bob')
  })

  it('does not show pending badge when acting as alice', () => {
    renderNav({ actingUser: 'alice', onSwitchUser: vi.fn(), pendingCount: 3 })
    expect(screen.queryByText('3')).not.toBeInTheDocument()
  })

  it('shows pending badge with count when acting as bob and count > 0', () => {
    renderNav({ actingUser: 'bob', onSwitchUser: vi.fn(), pendingCount: 2 })
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('does not show pending badge when pendingCount is 0', () => {
    renderNav({ actingUser: 'bob', onSwitchUser: vi.fn(), pendingCount: 0 })
    // Badge should not render when count is 0
    const badges = screen.queryAllByText('0')
    expect(badges).toHaveLength(0)
  })

  it('navigates to / when user is switched (handles stale view from any route)', () => {
    render(
      <MemoryRouter initialEntries={['/tasks']}>
        <Nav actingUser="alice" onSwitchUser={vi.fn()} />
        <LocationDisplay />
      </MemoryRouter>
    )
    expect(screen.getByTestId('location').textContent).toBe('/tasks')
    fireEvent.change(screen.getByLabelText('Switch acting user'), { target: { value: 'bob' } })
    expect(screen.getByTestId('location').textContent).toBe('/')
  })
})
