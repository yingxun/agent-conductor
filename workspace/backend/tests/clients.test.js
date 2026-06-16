// tests/clients.test.js — US002 (GET /api/v1/clients) and US003 (GET /api/v1/clients/:id)
import request from 'supertest'
import app from '../app.js'
import { __simulateError } from '../data.js'

describe('GET /api/v1/clients', () => {
  it('returns 200 with all 5 clients', async () => {
    const res = await request(app).get('/api/v1/clients')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body).toHaveLength(5)
  })

  it('each client has required fields', async () => {
    const res = await request(app).get('/api/v1/clients')
    for (const c of res.body) {
      expect(c).toHaveProperty('client_id')
      expect(c).toHaveProperty('name')
      expect(c).toHaveProperty('account_number')
      expect(c).toHaveProperty('credit_score')
      expect(c).toHaveProperty('has_late_fee')
      expect(c).toHaveProperty('loans')
      expect(Array.isArray(c.loans)).toBe(true)
    }
  })

  it('C003 (Priya Nair) has empty loans array and no late fee', async () => {
    const res = await request(app).get('/api/v1/clients')
    const c003 = res.body.find(c => c.client_id === 'C003')
    expect(c003).toBeDefined()
    expect(c003.loans).toHaveLength(0)
    expect(c003.has_late_fee).toBe(false)
  })

  it('clients with late fees have has_late_fee: true', async () => {
    const res = await request(app).get('/api/v1/clients')
    const withFee = res.body.filter(c => ['C001', 'C002', 'C004'].includes(c.client_id))
    for (const c of withFee) {
      expect(c.has_late_fee).toBe(true)
    }
  })

  it('client list loans do not include current_due_date', async () => {
    const res = await request(app).get('/api/v1/clients')
    const c001 = res.body.find(c => c.client_id === 'C001')
    expect(c001.loans[0]).not.toHaveProperty('current_due_date')
  })

  it('returns 500 when data store throws', async () => {
    __simulateError()
    const res = await request(app).get('/api/v1/clients')
    expect(res.status).toBe(500)
    expect(res.body).toHaveProperty('error')
  })
})

describe('GET /api/v1/clients/:id', () => {
  it('returns 200 with full client detail for C001', async () => {
    const res = await request(app).get('/api/v1/clients/C001')
    expect(res.status).toBe(200)
    expect(res.body.client_id).toBe('C001')
    expect(res.body.name).toBe('Sarah Tan')
    expect(res.body.account_number).toBe('ACC-1001')
    expect(res.body.credit_score).toBe(742)
  })

  it('returns late_fee object for C001', async () => {
    const res = await request(app).get('/api/v1/clients/C001')
    expect(res.body.late_fee).not.toBeNull()
    expect(res.body.late_fee.amount).toBe(45.0)
    expect(res.body.late_fee.charged_date).toBe('2026-06-01')
  })

  it('returns late_fee: null for C003', async () => {
    const res = await request(app).get('/api/v1/clients/C003')
    expect(res.status).toBe(200)
    expect(res.body.late_fee).toBeNull()
  })

  it('returns late_fee: null for C005', async () => {
    const res = await request(app).get('/api/v1/clients/C005')
    expect(res.status).toBe(200)
    expect(res.body.late_fee).toBeNull()
  })

  it('returns loans with current_due_date for C002', async () => {
    const res = await request(app).get('/api/v1/clients/C002')
    expect(res.status).toBe(200)
    expect(res.body.loans).toHaveLength(2)
    for (const loan of res.body.loans) {
      expect(loan).toHaveProperty('loan_id')
      expect(loan).toHaveProperty('loan_type')
      expect(loan).toHaveProperty('current_due_date')
    }
  })

  it('returns late_fee object for C002', async () => {
    const res = await request(app).get('/api/v1/clients/C002')
    expect(res.body.late_fee).not.toBeNull()
    expect(res.body.late_fee.amount).toBe(120.0)
    expect(res.body.late_fee.charged_date).toBe('2026-05-28')
  })

  it('returns late_fee object for C004', async () => {
    const res = await request(app).get('/api/v1/clients/C004')
    expect(res.body.late_fee).not.toBeNull()
    expect(res.body.late_fee.amount).toBe(75.0)
    expect(res.body.late_fee.charged_date).toBe('2026-06-05')
  })

  it('returns 404 for unknown client C999', async () => {
    const res = await request(app).get('/api/v1/clients/C999')
    expect(res.status).toBe(404)
    expect(res.body).toHaveProperty('error')
    expect(res.body.error).toMatch(/C999/)
  })

  it('returns 500 when data store throws', async () => {
    __simulateError()
    const res = await request(app).get('/api/v1/clients/C001')
    expect(res.status).toBe(500)
    expect(res.body).toHaveProperty('error')
  })
})
