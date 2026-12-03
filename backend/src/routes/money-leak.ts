import { Router } from 'express'
import { MoneyLeakService } from '../services/money-leak.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// ANALYZE MONEY LEAKS
router.post('/analyze', asyncHandler(async (req: AuthRequest, res) => {
  const { threshold = 500, limit = 5 } = req.body
  const result = await MoneyLeakService.getTopMoneyLeaks(req.userId!, threshold, limit)
  res.json({ success: true, data: result })
}))

export default router
