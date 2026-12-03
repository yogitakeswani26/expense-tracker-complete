import { Router } from 'express'
import { ExpenseComparisonService } from '../services/expense-comparison.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// COMPARE MONTHS
router.post('/months', asyncHandler(async (req: AuthRequest, res) => {
  const { month1, month2 } = req.body
  if (!month1 || !month2) {
    return res.status(400).json({ error: 'month1 and month2 are required (YYYY-MM format)' })
  }
  const result = await ExpenseComparisonService.compareMonths(req.userId!, month1, month2)
  res.json({ success: true, data: result })
}))

// GET YEAR COMPARISON
router.get('/year/:year', asyncHandler(async (req: AuthRequest, res) => {
  const year = parseInt(req.params.year)
  if (isNaN(year)) {
    return res.status(400).json({ error: 'Year must be a valid number' })
  }
  const result = await ExpenseComparisonService.getYearComparison(req.userId!, year)
  res.json({ success: true, data: result })
}))

export default router
