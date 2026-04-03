import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { env } from './config/env'
import authRoutes from './routes/auth.routes'

const app = express()

app.use(express.json())
app.use(cookieParser())
app.use(cors({
  origin: env.nodeEnv === 'production'
    ? process.env.FRONTEND_URL
    : 'http://localhost:3000',
  credentials: true,
}))

app.use('/auth', authRoutes)

// health check endpoint to be used by railway to verify the service is alive
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

export default app