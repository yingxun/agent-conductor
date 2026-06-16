import express from 'express'
import cors from 'cors'
import clientsRouter from './routes/clients.js'
import tasksRouter from './routes/tasks.js'
import dashboardRouter from './routes/dashboard.js'

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/v1/clients', clientsRouter)
app.use('/api/v1/tasks', tasksRouter)
app.use('/api/v1/dashboard', dashboardRouter)

// 404 handler — must be last
app.use((req, res) => res.status(404).json({ error: 'Not found' }))

export default app
