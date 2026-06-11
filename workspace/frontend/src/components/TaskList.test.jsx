import { render, screen } from '@testing-library/react'
import TaskList from './TaskList'

const tasks = [
  { id: 1, title: 'Buy groceries', done: false },
  { id: 2, title: 'Call dentist',  done: true  },
]

describe('TaskList', () => {
  it('renders all tasks when tasks array is non-empty', () => {
    render(<TaskList tasks={tasks} onToggle={vi.fn()} onDelete={vi.fn()} error={null} />)
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    expect(screen.getByText('Call dentist')).toBeInTheDocument()
  })

  it('shows an empty-state message when there are no tasks', () => {
    render(<TaskList tasks={[]} onToggle={vi.fn()} onDelete={vi.fn()} error={null} />)
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument()
  })

  it('shows an error message when error prop is provided', () => {
    render(<TaskList tasks={[]} onToggle={vi.fn()} onDelete={vi.fn()} error="Failed to load tasks" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load tasks')
  })

  it('does not render task items when there is an error', () => {
    render(<TaskList tasks={tasks} onToggle={vi.fn()} onDelete={vi.fn()} error="Oops" />)
    expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument()
  })
})
