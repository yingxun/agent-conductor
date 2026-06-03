import { render, screen, fireEvent } from '@testing-library/react'
import TaskItem from './TaskItem'

const activeTask = { id: 1, title: 'Buy groceries', done: false }
const doneTask   = { id: 2, title: 'Call dentist',  done: true  }

describe('TaskItem', () => {
  it('renders the task title', () => {
    render(<TaskItem task={activeTask} onToggle={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
  })

  it('renders an unchecked checkbox for an active task', () => {
    render(<TaskItem task={activeTask} onToggle={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('renders a checked checkbox and strikethrough for a done task', () => {
    render(<TaskItem task={doneTask} onToggle={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByRole('checkbox')).toBeChecked()
    expect(screen.getByText('Call dentist')).toHaveClass('line-through')
  })

  it('calls onToggle with correct id and new done value when checkbox changes', () => {
    const onToggle = vi.fn()
    render(<TaskItem task={activeTask} onToggle={onToggle} onDelete={vi.fn()} />)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledWith(1, true)
  })

  it('calls onToggle to reopen a done task', () => {
    const onToggle = vi.fn()
    render(<TaskItem task={doneTask} onToggle={onToggle} onDelete={vi.fn()} />)
    fireEvent.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledWith(2, false)
  })

  it('calls onDelete with the task id when the delete button is clicked', () => {
    const onDelete = vi.fn()
    render(<TaskItem task={activeTask} onToggle={vi.fn()} onDelete={onDelete} />)
    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    expect(onDelete).toHaveBeenCalledWith(1)
  })
})
