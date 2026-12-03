import { Router } from 'express'
import { SpendingInsightService } from '../services/spending-insight.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// GET SPENDING INSIGHTS
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const insights = await SpendingInsightService.generateInsights(req.userId!)
  res.json({ success: true, data: insights })
}))

export default router
