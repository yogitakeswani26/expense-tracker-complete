import { Router } from 'express'
import { DailySpendingLimitService } from '../services/daily-spending-limit.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { GetSpendingLimitSchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

// CHECK DAILY SPENDING LIMIT
router.get('/check', asyncHandler(async (req: AuthRequest, res) => {
  const { customLimit } = GetSpendingLimitSchema.parse(req.query)
  const result = await DailySpendingLimitService.checkDailyLimit(req.userId!, customLimit)
  res.json({ success: true, data: result })
}))

export default router
