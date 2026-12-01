import { Router } from 'express'
import { MoodService } from '../services/mood.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const entry = await MoodService.addMoodEntry(req.userId!, req.body)
  res.status(201).json({ success: true, entry })
}))

router.get('/stats', asyncHandler(async (req: AuthRequest, res) => {
  const stats = await MoodService.getMoodStats(req.userId!)
  res.json({ success: true, stats })
}))

router.get('/trend', asyncHandler(async (req: AuthRequest, res) => {
  const days = parseInt(req.query.days as string) || 30
  const trend = await MoodService.getMoodTrend(req.userId!, days)
  res.json({ success: true, trend })
}))

export default router
