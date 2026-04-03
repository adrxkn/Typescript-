import express from 'express'
import cors from 'cors'
import { env } from './config/env'

const app = express()

app.use(express.json())

app.use(cors({
  origin: env.nodeEnv === 'production'
    ? process.env.FRONTEND_URL
    : 'http://localhost:3000',
  credentials: true,
}))

// health check endpoint to be used by railway to verify the service is alive
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

export default app