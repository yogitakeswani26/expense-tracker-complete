import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { createServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import { connectDB } from './config/database'
import { errorHandler, asyncHandler } from './middleware/errorHandler'
import authRoutes from './routes/auth'
import expenseRoutes from './routes/expenses'
import incomeRoutes from './routes/income'
import analyticsRoutes from './routes/analytics'
import budgetRoutes from './routes/budgets'
import settlementRoutes from './routes/settlements'
import subscriptionRoutes from './routes/subscriptions'
import goalRoutes from './routes/goals'
import challengeRoutes from './routes/challenges'
import moodRoutes from './routes/mood'
import healthRoutes from './routes/health'
import diaryRoutes from './routes/diary'
import noBuyRoutes from './routes/nobuy'
import regretRoutes from './routes/regret'
import moneyLeakRoutes from './routes/money-leak'
import budgetWarningsRoutes from './routes/budget-warnings'
import spendingLimitRoutes from './routes/spending-limit'
import streaksRoutes from './routes/streaks'
import udhaarRoutes from './routes/udhaar'
import categoriesRoutes from './routes/categories'
import calendarRoutes from './routes/calendar'
import spendingInsightsRoutes from './routes/spending-insights'
import expenseComparisonRoutes from './routes/expense-comparison'
import weeklySummaryRoutes from './routes/weekly-summary'
import logger from './utils/logger'

const app = express()
const httpServer = createServer(app)

const corsOptions = {
  origin: (origin: any, callback: any) => {
    const allowedOrigins = [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:5175',
      'http://localhost:3000',
    ]

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      let hostname: string
      try {
        hostname = new URL(origin).hostname
      } catch {
        callback(new Error('Origin not allowed'))
        return
      }

      const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1'
      const isVercelHost = hostname === 'vercel.app' || hostname.endsWith('.vercel.app')
      if (isLocalhost || isVercelHost) callback(null, true)
      else callback(new Error('Origin not allowed'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
  optionsSuccessStatus: 200,
}

const io = new SocketIOServer(httpServer, {
  cors: corsOptions,
  transports: ['websocket', 'polling'],
})

const PORT = process.env.PORT || 3001

// Force rebuild: 2026-12-02 12:59
// Middleware order matters - CORS must be first
app.use(cors(corsOptions))
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
})

// Explicit OPTIONS handling for preflight requests
app.options('*', cors(corsOptions))

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`)
  next()
})

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

// API Routes
app.use('/api/v1/auth', authLimiter, authRoutes)
app.use('/api/v1/expenses', expenseRoutes)
app.use('/api/v1/income', incomeRoutes)
app.use('/api/v1/analytics', analyticsRoutes)
app.use('/api/v1/budgets', budgetRoutes)
app.use('/api/v1/settlements', settlementRoutes)
app.use('/api/v1/subscriptions', subscriptionRoutes)
app.use('/api/v1/goals', goalRoutes)
app.use('/api/v1/challenges', challengeRoutes)
app.use('/api/v1/mood', moodRoutes)
app.use('/api/v1/health', healthRoutes)
app.use('/api/v1/diary', diaryRoutes)
app.use('/api/v1/nobuy', noBuyRoutes)
app.use('/api/v1/regret', regretRoutes)
// PaisaPilot Routes
app.use('/api/v1/money-leak', moneyLeakRoutes)
app.use('/api/v1/budget-warnings', budgetWarningsRoutes)
app.use('/api/v1/spending-limit', spendingLimitRoutes)
app.use('/api/v1/streaks', streaksRoutes)
app.use('/api/v1/udhaar', udhaarRoutes)
app.use('/api/v1/categories', categoriesRoutes)
app.use('/api/v1/calendar', calendarRoutes)
app.use('/api/v1/spending-insights', spendingInsightsRoutes)
app.use('/api/v1/expense-comparison', expenseComparisonRoutes)
app.use('/api/v1/weekly-summary', weeklySummaryRoutes)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', path: req.path })
})

// Global error handler
app.use(errorHandler)

// WebSocket Events
io.on('connection', (socket) => {
  logger.info(`✅ WebSocket connected: ${socket.id}`)

  socket.on('expense_added', (data) => {
    socket.broadcast.emit('expense_updated', data)
  })

  socket.on('income_added', (data) => {
    socket.broadcast.emit('income_updated', data)
  })

  socket.on('budget_alert', (data) => {
    socket.broadcast.emit('budget_notification', data)
  })

  socket.on('disconnect', () => {
    logger.info(`❌ WebSocket disconnected: ${socket.id}`)
  })

  socket.on('error', (error) => {
    logger.error(`WebSocket error for ${socket.id}:`, error)
  })
})

// Initialize and start server
const startServer = async () => {
  try {
    await connectDB()

    httpServer.listen(PORT, () => {
      logger.info(`✅ Server running on port ${PORT}`)
      logger.info(`✅ WebSocket ready for real-time updates`)
      logger.info(`✅ CORS enabled for ${process.env.FRONTEND_URL || 'http://localhost:5173'}`)
      logger.info(`✅ Environment: ${process.env.NODE_ENV || 'development'}`)
    })

    process.on('SIGTERM', async () => {
      logger.info('SIGTERM received, shutting down gracefully...')
      httpServer.close(async () => {
        logger.info('Server closed')
        process.exit(0)
      })
    })
  } catch (error) {
    logger.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()

export default app
export { io }
