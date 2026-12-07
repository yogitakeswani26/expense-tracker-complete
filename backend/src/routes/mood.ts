import { Router } from 'express'
import { MoodService } from '../services/mood.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { CreateMoodEntrySchema, GetMoodTrendSchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = CreateMoodEntrySchema.parse(req.body)
  const entry = await MoodService.addMoodEntry(req.userId!, data)
  res.status(201).json({ success: true, entry })
}))

router.get('/stats', asyncHandler(async (req: AuthRequest, res) => {
  const stats = await MoodService.getMoodStats(req.userId!)
  res.json({ success: true, stats })
}))

router.get('/trend', asyncHandler(async (req: AuthRequest, res) => {
  const { days } = GetMoodTrendSchema.parse(req.query)
  const trend = await MoodService.getMoodTrend(req.userId!, days)
  res.json({ success: true, trend })
}))

export default router
