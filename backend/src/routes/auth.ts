import { Router } from 'express'
import { AuthService } from '../services/auth.service'
import { SignupSchema, LoginSchema } from '../validators/schemas'
import { asyncHandler, AppError } from '../middleware/errorHandler'
import { authenticateToken } from '../middleware/auth'

const router = Router()

router.post(
  '/signup',
  asyncHandler(async (req, res) => {
    try {
      const { email, password, name } = SignupSchema.parse(req.body)
      const result = await AuthService.signup(email, password, name)
      res.status(201).json(result)
    } catch (error: any) {
      if (error.message.includes('already exists')) {
        throw new AppError(error.message, 400)
      }
      throw error
    }
  }),
)

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = LoginSchema.parse(req.body)

    const result = await AuthService.login(email, password)

    res.json(result)
  }),
)

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const { refreshToken } = req.body

    if (!refreshToken) {
      throw new AppError('Refresh token required', 400)
    }

    const accessToken = AuthService.refreshAccessToken(refreshToken)

    res.json({ accessToken })
  }),
)

router.get(
  '/profile',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { User, Family } = await import('../models.js')
    const user = await User.findById(req.userId).select('-password')

    if (!user) {
      throw new AppError('User not found', 404)
    }

    // Get user's default family (first one they own)
    const family = await Family.findOne({ owner: req.userId }).select('_id')

    res.json({ user, familyId: family?._id })
  }),
)

export default router
