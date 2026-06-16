// In-memory mock data store for Banking Operations Portal POC

export const ROLES = {
  alice: 'maker',
  bob: 'checker',
}

export const clients = [
  {
    client_id: 'C001',
    name: 'Sarah Tan',
    account_number: 'ACC-1001',
    credit_score: 742,
    late_fee: { amount: 45.0, charged_date: '2026-06-01' },
    loans: [
      { loan_id: 'L-2001', loan_type: 'personal', current_due_date: '2026-06-20' },
    ],
  },
  {
    client_id: 'C002',
    name: 'James Lim',
    account_number: 'ACC-1002',
    credit_score: 688,
    late_fee: { amount: 120.0, charged_date: '2026-05-28' },
    loans: [
      { loan_id: 'L-2002', loan_type: 'mortgage', current_due_date: '2026-06-25' },
      { loan_id: 'L-2003', loan_type: 'personal', current_due_date: '2026-07-01' },
    ],
  },
  {
    client_id: 'C003',
    name: 'Priya Nair',
    account_number: 'ACC-1003',
    credit_score: 715,
    late_fee: null,
    loans: [],
  },
  {
    client_id: 'C004',
    name: 'David Wong',
    account_number: 'ACC-1004',
    credit_score: 630,
    late_fee: { amount: 75.0, charged_date: '2026-06-05' },
    loans: [
      { loan_id: 'L-2004', loan_type: 'business', current_due_date: '2026-06-18' },
    ],
  },
  {
    client_id: 'C005',
    name: 'Aisha Rahman',
    account_number: 'ACC-1005',
    credit_score: 790,
    late_fee: null,
    loans: [
      { loan_id: 'L-2005', loan_type: 'mortgage', current_due_date: '2026-06-30' },
    ],
  },
]

// Pre-seeded tasks. nextTaskSeq tracks the counter for new task IDs (starts at 5).
let nextTaskSeq = 5

export function getNextTaskId() {
  const id = `TASK-${String(nextTaskSeq).padStart(4, '0')}`
  nextTaskSeq++
  return id
}

// Reset for tests — call this in beforeEach
export function resetNextTaskSeq(n = 5) {
  nextTaskSeq = n
}

// tasks array — mutated at runtime
export const tasks = [
  {
    task_id: 'TASK-0001',
    type: 'fee_waiver',
    status: 'pending_review',
    created_by: 'alice',
    client_id: 'C001',
    fields: {
      client_id: 'C001',
      account_number: 'ACC-1001',
      fee_amount: 45.0,
      fee_date: '2026-06-01',
      waiver_reason: 'Customer was hospitalised on the due date and has a clean prior payment record.',
    },
    original_submitted_at: '2026-06-15T09:30:00.000Z',
    latest_resubmitted_at: null,
    last_updated: '2026-06-15T09:30:00.000Z',
    audit_trail: [
      { action: 'submitted', actor: 'alice', timestamp: '2026-06-15T09:30:00.000Z', comment: null },
    ],
  },
  {
    task_id: 'TASK-0002',
    type: 'interest_extension',
    status: 'approved',
    created_by: 'alice',
    client_id: 'C002',
    fields: {
      client_id: 'C002',
      loan_id: 'L-2002',
      current_due_date: '2026-06-25',
      requested_due_date: '2026-07-25',
      extension_reason: 'Client requested additional time due to cash flow disruption in June.',
    },
    original_submitted_at: '2026-06-15T09:00:00.000Z',
    latest_resubmitted_at: null,
    last_updated: '2026-06-15T09:45:00.000Z',
    audit_trail: [
      { action: 'submitted', actor: 'alice', timestamp: '2026-06-15T09:00:00.000Z', comment: null },
      { action: 'approved', actor: 'bob', timestamp: '2026-06-15T09:45:00.000Z', comment: 'Verified and approved.' },
    ],
  },
  {
    task_id: 'TASK-0003',
    type: 'loan_approval',
    status: 'rejected',
    created_by: 'alice',
    client_id: 'C004',
    fields: {
      client_id: 'C004',
      loan_type: 'business',
      principal_amount: 50000,
      tenure_months: 60,
      interest_rate_pct: 6.8,
      purpose: 'Working capital to expand the retail storefront inventory.',
    },
    original_submitted_at: '2026-06-15T08:00:00.000Z',
    latest_resubmitted_at: null,
    last_updated: '2026-06-15T08:10:00.000Z',
    audit_trail: [
      { action: 'submitted', actor: 'alice', timestamp: '2026-06-15T08:00:00.000Z', comment: null },
      { action: 'rejected', actor: 'bob', timestamp: '2026-06-15T08:10:00.000Z', comment: 'Principal exceeds the unsecured business limit. Reduce to 30000.' },
    ],
  },
  {
    task_id: 'TASK-0004',
    type: 'fee_waiver',
    status: 'draft',
    created_by: 'alice',
    client_id: 'C003',
    fields: {
      client_id: 'C003',
      account_number: 'ACC-1003',
      fee_amount: null,
      fee_date: null,
      waiver_reason: 'Pre-existing draft created before fee filtering rule was applied.',
    },
    original_submitted_at: null,
    latest_resubmitted_at: null,
    last_updated: '2026-06-15T07:00:00.000Z',
    audit_trail: [],
  },
]

// Test hook: call __simulateError() to make the next data call throw.
// Only for use in test suites — no-ops in production.
let _throwNext = false
export function __simulateError() { _throwNext = true }
function _checkThrow() { if (_throwNext) { _throwNext = false; throw new Error('simulated data error') } }

// Helper: get all clients (used by list route; separated to allow test error injection)
export function getAllClients() {
  _checkThrow()
  return clients
}

// Helper: find client by id
export function findClient(clientId) {
  _checkThrow()
  return clients.find(c => c.client_id === clientId) ?? null
}

// Helper: find task by id
export function findTask(taskId) {
  _checkThrow()
  return tasks.find(t => t.task_id === taskId) ?? null
}

// Helper: remove task by id, returns true if removed
export function removeTask(taskId) {
  _checkThrow()
  const idx = tasks.findIndex(t => t.task_id === taskId)
  if (idx === -1) return false
  tasks.splice(idx, 1)
  return true
}

// Helper: derive role from user_id
export function roleOf(userId) {
  return ROLES[userId] ?? null
}

// Helper: get tasks visible to a user (maker sees own, checker sees all)
export function visibleTasks(userId) {
  _checkThrow()
  const role = roleOf(userId)
  if (role === 'checker') return tasks
  return tasks.filter(t => t.created_by === userId)
}
