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
    const result = await AuthService.getProfile(req.userId!)
    res.json(result)
  }),
)

router.put(
  '/profile',
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { name, age, phone, occupation, monthlyIncome, address, city, country, avatar } = req.body

    // Basic validation
    if (phone && !/^[0-9]{10}$/.test(phone)) {
      throw new AppError('Invalid phone number. Must be 10 digits.', 400)
    }

    if (age && (age < 13 || age > 120)) {
      throw new AppError('Age must be between 13 and 120.', 400)
    }

    const result = await AuthService.updateProfile(req.userId!, {
      name,
      age,
      phone,
      occupation,
      monthlyIncome,
      address,
      city,
      country,
      avatar,
    })

    res.json(result)
  }),
)

export default router
