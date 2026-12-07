import { Router } from 'express'
import { WeeklySummaryService } from '../services/weekly-summary.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { GetWeeklySummarySchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

// GET WEEKLY SUMMARY
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const { week: weekNumber } = GetWeeklySummarySchema.parse(req.query)
  const result = await WeeklySummaryService.getWeeklySummary(req.userId!, weekNumber)
  res.json({ success: true, data: result })
}))

// COMPARE WEEKS
router.get('/compare', asyncHandler(async (req: AuthRequest, res) => {
  const result = await WeeklySummaryService.compareWeeks(req.userId!)
  res.json({ success: true, data: result })
}))

export default router
