// src/App.test.jsx — US001 App-level integration: user-switching wires downstream API calls
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { vi, beforeEach, describe, it, expect } from 'vitest'
import App from './App'
import * as apiClient from './api/client'

vi.mock('./api/client')

const ALICE_STATS = { open_count: 2, pending_review_count: 1, closed_count: 1, recent_activity: [] }
const BOB_STATS   = { open_count: 3, pending_review_count: 2, closed_count: 2, recent_activity: [] }

const BOB_TASKS = [
  { task_id: 'TASK-0001', status: 'pending_review', created_by: 'alice', type: 'fee_waiver',         client_id: 'C001', client_name: 'Sarah Tan', last_updated: '2026-06-15T09:30:00Z' },
  { task_id: 'TASK-0002', status: 'approved',        created_by: 'alice', type: 'interest_extension', client_id: 'C002', client_name: 'James Lim', last_updated: '2026-06-15T09:45:00Z' },
]

beforeEach(() => {
  vi.clearAllMocks()
  apiClient.getDashboardStats.mockResolvedValue(ALICE_STATS)
  apiClient.getTasks.mockResolvedValue([])
})

describe('App — user-switching integration (US001)', () => {
  it('calls getDashboardStats with alice on initial render', async () => {
    render(<App />)
    await waitFor(() => expect(apiClient.getDashboardStats).toHaveBeenCalledWith('alice'))
  })

  it('calls getDashboardStats with bob after switching to bob', async () => {
    apiClient.getDashboardStats
      .mockResolvedValueOnce(ALICE_STATS)
      .mockResolvedValueOnce(BOB_STATS)
    render(<App />)
    await screen.findByDisplayValue('Alice (Maker)')
    fireEvent.change(screen.getByLabelText('Switch acting user'), { target: { value: 'bob' } })
    await waitFor(() => expect(apiClient.getDashboardStats).toHaveBeenCalledWith('bob'))
  })

  it('calls getTasks with bob for pending badge after switching to bob', async () => {
    apiClient.getTasks.mockResolvedValue(BOB_TASKS)
    render(<App />)
    await screen.findByDisplayValue('Alice (Maker)')
    fireEvent.change(screen.getByLabelText('Switch acting user'), { target: { value: 'bob' } })
    await waitFor(() => expect(apiClient.getTasks).toHaveBeenCalledWith('bob'))
  })

  it('shows pending badge with correct count derived from pending_review tasks', async () => {
    apiClient.getDashboardStats.mockResolvedValue(BOB_STATS)
    apiClient.getTasks.mockResolvedValue(BOB_TASKS) // 1 pending_review task
    render(<App />)
    fireEvent.change(screen.getByLabelText('Switch acting user'), { target: { value: 'bob' } })
    // BOB_TASKS has 1 pending_review task → badge should show '1'
    await waitFor(() => expect(screen.getByText('1')).toBeInTheDocument())
  })
})
