import { Router } from 'express'
import { HealthScoreService } from '../services/health-score.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

router.post('/calculate', asyncHandler(async (req: AuthRequest, res) => {
  const score = await HealthScoreService.calculateScore(req.userId!)
  res.json({ success: true, score })
}))

router.get('/latest', asyncHandler(async (req: AuthRequest, res) => {
  const score = await HealthScoreService.getLatestScore(req.userId!)
  res.json({ success: true, score })
}))

router.get('/history', asyncHandler(async (req: AuthRequest, res) => {
  const scores = await HealthScoreService.getScoreHistory(req.userId!)
  res.json({ success: true, scores })
}))

export default router
