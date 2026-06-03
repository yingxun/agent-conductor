import express from 'express'
import cors from 'cors'
import tasksRouter from './routes/tasks.js'

const app = express()

// TODO: restrict CORS_ORIGIN before production
app.use(cors({ origin: process.env.CORS_ORIGIN ?? '*' }))
app.use(express.json())

app.use('/api/tasks', tasksRouter)

app.use((req, res) => res.status(404).json({ error: 'Not found' }))

export default app
