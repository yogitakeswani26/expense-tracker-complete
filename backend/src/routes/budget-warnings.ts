import { Router } from 'express'
import { BudgetWarningService } from '../services/budget-warning.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// GET BUDGET WARNINGS
router.get('/warnings', asyncHandler(async (req: AuthRequest, res) => {
  const warnings = await BudgetWarningService.checkBudgetStatus(req.userId!)
  res.json({ success: true, warnings })
}))

export default router
