import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import TodoPage from './TodoPage'
import * as client from '../api/client'

vi.mock('../api/client')

const sampleTasks = [
  { id: 1, title: 'Buy groceries', done: false, created_at: '2026-06-04T09:30:00.000Z' },
  { id: 2, title: 'Call dentist',  done: true,  created_at: '2026-06-04T08:15:00.000Z' },
]

beforeEach(() => {
  vi.clearAllMocks()
})

describe('TodoPage', () => {
  describe('US001 — View task list', () => {
    it('shows a loading indicator while fetching, then renders tasks', async () => {
      client.getTasks.mockResolvedValue(sampleTasks)
      render(<TodoPage />)
      expect(screen.getByText(/loading tasks/i)).toBeInTheDocument()
      await waitFor(() => expect(screen.queryByText(/loading tasks/i)).not.toBeInTheDocument())
      expect(screen.getByText('Buy groceries')).toBeInTheDocument()
      expect(screen.getByText('Call dentist')).toBeInTheDocument()
    })

    it('shows empty state when task list is empty', async () => {
      client.getTasks.mockResolvedValue([])
      render(<TodoPage />)
      await waitFor(() => expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument())
    })

    it('shows a fetch error when getTasks fails', async () => {
      client.getTasks.mockRejectedValue(new Error('Failed to fetch tasks'))
      render(<TodoPage />)
      await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Failed to fetch tasks'))
    })

    it('visually distinguishes done tasks (strikethrough)', async () => {
      client.getTasks.mockResolvedValue(sampleTasks)
      render(<TodoPage />)
      await waitFor(() => expect(screen.getByText('Call dentist')).toHaveClass('line-through'))
    })
  })

  describe('US002 — Add a task', () => {
    it('adds a new task to the list on successful POST', async () => {
      client.getTasks.mockResolvedValue(sampleTasks)
      const newTask = { id: 3, title: 'Walk the dog', done: false, created_at: '2026-06-04T10:00:00.000Z' }
      client.createTask.mockResolvedValue(newTask)
      render(<TodoPage />)
      await waitFor(() => expect(screen.getByText('Buy groceries')).toBeInTheDocument())

      await userEvent.type(screen.getByRole('textbox', { name: /new task title/i }), 'Walk the dog')
      fireEvent.submit(screen.getByRole('form', { name: /add task form/i }))

      await waitFor(() => expect(screen.getByText('Walk the dog')).toBeInTheDocument())
      expect(client.createTask).toHaveBeenCalledWith('Walk the dog')
    })

    it('does not call createTask when input is empty', async () => {
      client.getTasks.mockResolvedValue([])
      render(<TodoPage />)
      await waitFor(() => expect(screen.queryByText(/loading/i)).not.toBeInTheDocument())
      fireEvent.submit(screen.getByRole('form', { name: /add task form/i }))
      expect(client.createTask).not.toHaveBeenCalled()
    })
  })

  describe('US003 — Complete or reopen a task', () => {
    it('calls updateTask and reflects new done state on toggle', async () => {
      client.getTasks.mockResolvedValue([sampleTasks[0]])
      const toggled = { ...sampleTasks[0], done: true }
      client.updateTask.mockResolvedValue(toggled)
      render(<TodoPage />)
      await waitFor(() => expect(screen.getByText('Buy groceries')).toBeInTheDocument())

      fireEvent.click(screen.getByRole('checkbox'))
      expect(client.updateTask).toHaveBeenCalledWith(1, { done: true })
      await waitFor(() => expect(screen.getByText('Buy groceries')).toHaveClass('line-through'))
    })

    it('reverts optimistic checkbox state and shows error when PATCH fails', async () => {
      client.getTasks.mockResolvedValue([sampleTasks[0]])
      client.updateTask.mockRejectedValue(new Error('Failed to update task'))
      render(<TodoPage />)
      await waitFor(() => expect(screen.getByText('Buy groceries')).toBeInTheDocument())

      const checkbox = screen.getByRole('checkbox')
      expect(checkbox).not.toBeChecked()
      fireEvent.click(checkbox)

      // Optimistic: checked
      await waitFor(() => expect(screen.getByRole('checkbox')).not.toBeChecked())
      // Reverted back after error
      await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Failed to update task'))
    })
  })

  describe('US004 — Delete a task', () => {
    it('calls deleteTask and removes task from list on success', async () => {
      client.getTasks.mockResolvedValue([sampleTasks[0]])
      client.deleteTask.mockResolvedValue(null)
      render(<TodoPage />)
      await waitFor(() => expect(screen.getByText('Buy groceries')).toBeInTheDocument())

      fireEvent.click(screen.getByRole('button', { name: /delete "Buy groceries"/i }))
      expect(client.deleteTask).toHaveBeenCalledWith(1)
      await waitFor(() => expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument())
    })

    it('keeps task in list and shows error when DELETE fails', async () => {
      client.getTasks.mockResolvedValue([sampleTasks[0]])
      client.deleteTask.mockRejectedValue(new Error('Failed to delete task'))
      render(<TodoPage />)
      await waitFor(() => expect(screen.getByText('Buy groceries')).toBeInTheDocument())

      fireEvent.click(screen.getByRole('button', { name: /delete "Buy groceries"/i }))
      await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Failed to delete task'))
      expect(screen.getByText('Buy groceries')).toBeInTheDocument()
    })
  })
})
