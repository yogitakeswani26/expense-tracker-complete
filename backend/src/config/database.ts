import mongoose from 'mongoose'
import logger from '../utils/logger'

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker-complete'

    await mongoose.connect(mongoUri, {
      retryWrites: true,
      w: 'majority',
    })

    logger.info('✅ MongoDB connected successfully')
    return mongoose.connection
  } catch (error) {
    logger.error('❌ MongoDB connection failed:', error)
    process.exit(1)
  }
}

export const disconnectDB = async () => {
  try {
    await mongoose.disconnect()
    logger.info('MongoDB disconnected')
  } catch (error) {
    logger.error('MongoDB disconnect failed:', error)
  }
}
