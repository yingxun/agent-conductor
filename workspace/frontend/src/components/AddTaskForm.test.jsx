import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AddTaskForm from './AddTaskForm'

describe('AddTaskForm', () => {
  it('renders the input and button', () => {
    render(<AddTaskForm onAdd={vi.fn()} />)
    expect(screen.getByRole('textbox', { name: /new task title/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument()
  })

  it('calls onAdd with trimmed title and clears input on success', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined)
    render(<AddTaskForm onAdd={onAdd} />)
    const input = screen.getByRole('textbox', { name: /new task title/i })
    await userEvent.type(input, '  Buy groceries  ')
    fireEvent.submit(screen.getByRole('form', { name: /add task form/i }))
    await waitFor(() => expect(onAdd).toHaveBeenCalledWith('Buy groceries'))
    await waitFor(() => expect(input.value).toBe(''))
  })

  it('shows a validation message and sends no request when input is empty', async () => {
    const onAdd = vi.fn()
    render(<AddTaskForm onAdd={onAdd} />)
    fireEvent.submit(screen.getByRole('form', { name: /add task form/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/cannot be empty/i)
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('shows a validation message when input is only whitespace', async () => {
    const onAdd = vi.fn()
    render(<AddTaskForm onAdd={onAdd} />)
    await userEvent.type(screen.getByRole('textbox', { name: /new task title/i }), '   ')
    fireEvent.submit(screen.getByRole('form', { name: /add task form/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/cannot be empty/i)
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('shows a server error message when onAdd rejects', async () => {
    const onAdd = vi.fn().mockRejectedValue(new Error('Network error'))
    render(<AddTaskForm onAdd={onAdd} />)
    await userEvent.type(screen.getByRole('textbox', { name: /new task title/i }), 'Test task')
    fireEvent.submit(screen.getByRole('form', { name: /add task form/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Network error')
  })

  it('disables input and button while submitting', async () => {
    let resolveAdd
    const onAdd = vi.fn(() => new Promise((res) => { resolveAdd = res }))
    render(<AddTaskForm onAdd={onAdd} />)
    await userEvent.type(screen.getByRole('textbox', { name: /new task title/i }), 'Test')
    fireEvent.submit(screen.getByRole('form', { name: /add task form/i }))
    expect(screen.getByRole('button', { name: /adding/i })).toBeDisabled()
    resolveAdd()
    await waitFor(() => expect(screen.getByRole('button', { name: /add task/i })).not.toBeDisabled())
  })
})
