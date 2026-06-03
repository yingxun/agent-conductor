import express from 'express'
import cors from 'cors'

const app = express()

app.use(cors())
app.use(express.json())

// Routes are registered here by backend-dev agent
// Example: import itemsRouter from './routes/items.js'
//          app.use('/api/items', itemsRouter)

app.use((req, res) => res.status(404).json({ error: 'Not found' }))

export default app
