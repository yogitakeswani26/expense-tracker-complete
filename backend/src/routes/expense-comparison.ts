import { Router } from 'express'
import { ExpenseComparisonService } from '../services/expense-comparison.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { CompareMonthsSchema, CompareYearSchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

// COMPARE MONTHS
router.post('/months', asyncHandler(async (req: AuthRequest, res) => {
  const { month1, month2 } = CompareMonthsSchema.parse(req.body)
  const result = await ExpenseComparisonService.compareMonths(req.userId!, month1, month2)
  res.json({ success: true, data: result })
}))

// GET YEAR COMPARISON
router.get('/year/:year', asyncHandler(async (req: AuthRequest, res) => {
  const year = CompareYearSchema.parse(req.params.year)
  const result = await ExpenseComparisonService.getYearComparison(req.userId!, year)
  res.json({ success: true, data: result })
}))

export default router
