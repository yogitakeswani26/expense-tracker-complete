import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { createServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import { connectDB } from './config/database.js'
import { errorHandler, asyncHandler } from './middleware/errorHandler.js'
import authRoutes from './routes/auth.js'
import expenseRoutes from './routes/expenses.js'
import incomeRoutes from './routes/income.js'
import analyticsRoutes from './routes/analytics.js'
import budgetRoutes from './routes/budgets.js'
import settlementRoutes from './routes/settlements.js'
import logger from './utils/logger.js'

const app = express()
const httpServer = createServer(app)

const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:3000',
  /\.vercel\.app$/,
  /localhost:\d+$/,
]

const corsOptions = {
  origin: (origin: any, callback: any) => {
    if (!origin || allowedOrigins.some(o => typeof o === 'string' ? o === origin : o.test(origin))) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
}

const io = new SocketIOServer(httpServer, {
  cors: corsOptions,
  transports: ['websocket', 'polling'],
})

const PORT = process.env.PORT || 3001

// Middleware
app.use(helmet())
app.use(cors(corsOptions))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))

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
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/expenses', expenseRoutes)
app.use('/api/v1/income', incomeRoutes)
app.use('/api/v1/analytics', analyticsRoutes)
app.use('/api/v1/budgets', budgetRoutes)
app.use('/api/v1/settlements', settlementRoutes)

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
