// routes/clients.js — US002 (GET /api/v1/clients) and US003 (GET /api/v1/clients/:id)
import express from 'express'
import { getAllClients, findClient } from '../data.js'

const router = express.Router()

// GET /api/v1/clients — list all clients (US002)
router.get('/', (req, res) => {
  try {
    const result = getAllClients().map(c => ({
      client_id: c.client_id,
      name: c.name,
      account_number: c.account_number,
      credit_score: c.credit_score,
      has_late_fee: c.late_fee !== null,
      loans: c.loans.map(l => ({ loan_id: l.loan_id, loan_type: l.loan_type })),
    }))
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch clients' })
  }
})

// GET /api/v1/clients/:id — client detail (US003)
router.get('/:id', (req, res) => {
  try {
    const client = findClient(req.params.id)
    if (!client) {
      return res.status(404).json({ error: `Client ${req.params.id} not found` })
    }
    res.json({
      client_id: client.client_id,
      name: client.name,
      account_number: client.account_number,
      credit_score: client.credit_score,
      late_fee: client.late_fee,
      loans: client.loans.map(l => ({
        loan_id: l.loan_id,
        loan_type: l.loan_type,
        current_due_date: l.current_due_date,
      })),
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch client' })
  }
})

export default router
