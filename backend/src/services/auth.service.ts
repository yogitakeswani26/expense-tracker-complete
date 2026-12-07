import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User, Family } from '../models'
import logger from '../utils/logger'
import { AppError } from '../middleware/errorHandler'

const JWT_SECRET = process.env.JWT_SECRET
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET

if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be configured in production')
  }
}

const DEVELOPMENT_JWT_SECRET = JWT_SECRET || 'development-only-access-secret'
const DEVELOPMENT_JWT_REFRESH_SECRET = JWT_REFRESH_SECRET || 'development-only-refresh-secret'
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

      // Create default family for user
      const defaultFamily = new Family({
        name: `${name}'s Family`,
        owner: user._id,
        members: [
          {
            userId: user._id,
            role: 'owner',
            joinedAt: new Date(),
            nickname: name,
          },
        ],
        currency: 'INR',
        color: '#0d9488',
      })

      await defaultFamily.save()

      // Generate tokens
      const { accessToken, refreshToken } = this.generateTokens(user._id.toString())

      logger.info(`✅ User registered: ${email}`)
      return {
        success: true,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          familyId: defaultFamily._id,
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
        throw new AppError('Invalid credentials', 401)
      }

      // Verify password
      const isPasswordValid = await bcryptjs.compare(password, user.password)
      if (!isPasswordValid) {
        throw new AppError('Invalid credentials', 401)
      }

      // Get user's default family
      const family = await Family.findOne({ owner: user._id }).select('_id')

      // Generate tokens
      const { accessToken, refreshToken } = this.generateTokens(user._id.toString())

      logger.info(`✅ User logged in: ${email}`)
      return {
        success: true,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          familyId: family?._id,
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
    const accessToken = jwt.sign({ userId }, DEVELOPMENT_JWT_SECRET, { expiresIn: JWT_EXPIRY })
    const refreshToken = jwt.sign({ userId }, DEVELOPMENT_JWT_REFRESH_SECRET, { expiresIn: REFRESH_EXPIRY })

    return { accessToken, refreshToken }
  }

  static verifyAccessToken(token: string) {
    try {
      const decoded = jwt.verify(token, DEVELOPMENT_JWT_SECRET) as { userId: string }
      return decoded
    } catch (error) {
      throw new Error('Invalid or expired token')
    }
  }

  static verifyRefreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, DEVELOPMENT_JWT_REFRESH_SECRET) as { userId: string }
      return decoded
    } catch (error) {
      throw new Error('Invalid or expired refresh token')
    }
  }

  static refreshAccessToken(refreshToken: string) {
    try {
      const decoded = this.verifyRefreshToken(refreshToken)
      const newAccessToken = jwt.sign({ userId: decoded.userId }, DEVELOPMENT_JWT_SECRET, {
        expiresIn: JWT_EXPIRY,
      })
      return newAccessToken
    } catch (error) {
      throw new AppError('Invalid or expired refresh token', 401)
    }
  }

  static async updateProfile(userId: string, profileData: any) {
    try {
      const user = await User.findById(userId)
      if (!user) {
        throw new AppError('User not found', 404)
      }

      // Update profile fields
      if (profileData.name !== undefined) user.name = profileData.name
      if (profileData.age !== undefined) user.age = profileData.age
      if (profileData.phone !== undefined) user.phone = profileData.phone
      if (profileData.occupation !== undefined) user.occupation = profileData.occupation
      if (profileData.monthlyIncome !== undefined) user.monthlyIncome = profileData.monthlyIncome
      if (profileData.address !== undefined) user.address = profileData.address
      if (profileData.city !== undefined) user.city = profileData.city
      if (profileData.country !== undefined) user.country = profileData.country
      if (profileData.avatar !== undefined) user.avatar = profileData.avatar

      // Mark profile as complete if all required fields are filled
      const isComplete = user.name && user.email && user.phone && user.occupation && user.monthlyIncome
      user.profileComplete = !!isComplete

      await user.save()
      logger.info(`✅ Profile updated: ${user.email}`)
      return {
        success: true,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          age: user.age,
          phone: user.phone,
          occupation: user.occupation,
          monthlyIncome: user.monthlyIncome,
          address: user.address,
          city: user.city,
          country: user.country,
          profileComplete: user.profileComplete,
        },
      }
    } catch (error: any) {
      logger.error('Profile update failed:', error.message)
      throw error
    }
  }

  static async getProfile(userId: string) {
    try {
      const user = await User.findById(userId).select('-password')
      if (!user) {
        throw new AppError('User not found', 404)
      }
      const family = await Family.findOne({ owner: user._id }).select('_id')

      return {
        success: true,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          familyId: family?._id,
          age: user.age,
          phone: user.phone,
          occupation: user.occupation,
          monthlyIncome: user.monthlyIncome,
          address: user.address,
          city: user.city,
          country: user.country,
          avatar: user.avatar,
          profileComplete: user.profileComplete,
          preferences: user.preferences,
        },
      }
    } catch (error: any) {
      logger.error('Profile fetch failed:', error.message)
      throw error
    }
  }
}
