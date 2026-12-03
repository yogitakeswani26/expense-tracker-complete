import { Router } from 'express'
import { StreakService } from '../services/streak.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// GET STREAKS
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const streaks = await StreakService.getStreak(req.userId!)
  res.json({ success: true, streaks })
}))

export default router
