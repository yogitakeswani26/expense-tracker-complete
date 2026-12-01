import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import logger from './utils/logger';

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Mock auth endpoints
app.post('/api/v1/auth/signup', (req, res) => {
  const { email, password, name } = req.body;
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    user: { id: 'user_123', email, name },
    accessToken: 'mock_token_123',
  });
});

app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (email && password) {
    res.json({
      success: true,
      message: 'Login successful',
      user: { id: 'user_123', email, name: email.split('@')[0] },
      accessToken: 'mock_token_123',
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Mock expense endpoints
app.get('/api/v1/expenses', (req, res) => {
  res.json({
    success: true,
    expenses: [
      { id: '1', amount: 500, category: 'food', description: 'Lunch' },
      { id: '2', amount: 1500, category: 'food', description: 'Coffee' },
    ],
  });
});

app.post('/api/v1/expenses', (req, res) => {
  const { amount, category, description } = req.body;
  res.status(201).json({
    success: true,
    expense: { id: 'exp_123', amount, category, description },
  });
});

// WebSocket
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  socket.emit('connected', { message: 'Connected to server' });

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });

  socket.on('expense_added', (data) => {
    io.emit('expense_updated', data);
  });
});

// Error handling
app.use((err: any, req: any, res: any, next: any) => {
  logger.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
httpServer.listen(PORT, () => {
  logger.info(`✅ Server listening on port ${PORT}`);
  logger.info(`✅ WebSocket ready for real-time updates`);
  logger.info(`✅ CORS enabled for ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
});

export default app;
