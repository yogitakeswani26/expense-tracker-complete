import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models'
import logger from '../utils/logger'

const JWT_SECRET = process.env.JWT_SECRET || 'secret'
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh-secret'
const JWT_EXPIRY = '15m'
const REFRESH_EXPIRY = '7d'

export class AuthService {
  static async signup(email: string, password: string, name: string) {
    try {
      // Check if user exists
      const existingUser = await User.findOne({ email: email.toLowerCase() })
      if (existingUser) {
        throw new Error('User already exists with this email')
      }

      // Hash password
      const hashedPassword = await bcryptjs.hash(password, 10)

      // Create user
      const user = new User({
        email: email.toLowerCase(),
        password: hashedPassword,
        name,
      })

      await user.save()

      // Generate tokens
      const { accessToken, refreshToken } = this.generateTokens(user._id.toString())

      logger.info(`✅ User registered: ${email}`)
      return {
        success: true,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
        },
        accessToken,
        refreshToken,
      }
    } catch (error: any) {
      logger.error('Signup failed:', error.message)
      throw error
    }
  }

  static async login(email: string, password: string) {
    try {
      // Find user
      const user = await User.findOne({ email: email.toLowerCase() })
      if (!user) {
        throw new Error('Invalid credentials')
      }

      // Verify password
      const isPasswordValid = await bcryptjs.compare(password, user.password)
      if (!isPasswordValid) {
        throw new Error('Invalid credentials')
      }

      // Generate tokens
      const { accessToken, refreshToken } = this.generateTokens(user._id.toString())

      logger.info(`✅ User logged in: ${email}`)
      return {
        success: true,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
        },
        accessToken,
        refreshToken,
      }
    } catch (error: any) {
      logger.error('Login failed:', error.message)
      throw error
    }
  }

  static generateTokens(userId: string) {
    const accessToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRY })
    const refreshToken = jwt.sign({ userId }, JWT_REFRESH_SECRET, { expiresIn: REFRESH_EXPIRY })

    return { accessToken, refreshToken }
  }

  static verifyAccessToken(token: string) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string }
      return decoded
    } catch (error) {
      throw new Error('Invalid or expired token')
    }
  }

  static verifyRefreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, JWT_REFRESH_SECRET) as { userId: string }
      return decoded
    } catch (error) {
      throw new Error('Invalid or expired refresh token')
    }
  }

  static refreshAccessToken(refreshToken: string) {
    try {
      const decoded = this.verifyRefreshToken(refreshToken)
      const newAccessToken = jwt.sign({ userId: decoded.userId }, JWT_SECRET, {
        expiresIn: JWT_EXPIRY,
      })
      return newAccessToken
    } catch (error) {
      throw new Error('Failed to refresh token')
    }
  }
}
