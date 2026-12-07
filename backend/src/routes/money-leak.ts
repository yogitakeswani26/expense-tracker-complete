import { Router } from 'express'
import { MoneyLeakService } from '../services/money-leak.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { AnalyzeMoneyLeaksSchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

// ANALYZE MONEY LEAKS
router.post('/analyze', asyncHandler(async (req: AuthRequest, res) => {
  const { threshold, limit } = AnalyzeMoneyLeaksSchema.parse(req.body)
  const [result, subscriptions] = await Promise.all([
    MoneyLeakService.getTopMoneyLeaks(req.userId!, threshold, limit),
    MoneyLeakService.getActiveSubscriptionCommitments(req.userId!),
  ])
  res.json({ success: true, data: result, subscriptions })
}))

export default router
