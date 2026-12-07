import { Router } from 'express'
import { AuthService } from '../services/auth.service'
import { SignupSchema, LoginSchema, RefreshTokenSchema, UpdateProfileSchema } from '../validators/schemas'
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
    const { refreshToken } = RefreshTokenSchema.parse(req.body)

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
    const { name, age, phone, occupation, monthlyIncome, address, city, country, avatar } =
      UpdateProfileSchema.parse(req.body)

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
