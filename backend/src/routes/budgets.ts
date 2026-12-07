import { Router } from 'express'
import { BudgetService } from '../services/budget.service'
import { CreateBudgetSchema, UpdateBudgetSchema } from '../validators/schemas'
import { asyncHandler, AppError } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// CREATE BUDGET
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = CreateBudgetSchema.parse(req.body)
  const budget = await BudgetService.createBudget(req.userId!, data)
  res.status(201).json({ success: true, budget })
}))

// GET ALL BUDGETS
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const budgets = await BudgetService.getBudgets(req.userId!)
  res.json({ success: true, budgets })
}))

// GET BUDGET BY ID
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const { Budget } = await import('../models.js')
  const budget = await Budget.findOne({ _id: req.params.id, userId: req.userId })
  if (!budget) {
    throw new AppError('Not found', 404)
  }
  res.json({ success: true, budget })
}))

// UPDATE BUDGET
router.patch('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const data = UpdateBudgetSchema.parse(req.body)
  const budget = await BudgetService.updateBudget(req.userId!, req.params.id, data)
  res.json({ success: true, budget })
}))

// DELETE BUDGET
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const { Budget } = await import('../models.js')
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.userId })
  if (!budget) throw new AppError('Not found', 404)
  res.json({ success: true })
}))

// GET BUDGET ALERTS
router.get('/:id/alerts', asyncHandler(async (req: AuthRequest, res) => {
  const alerts = await BudgetService.getBudgetAlerts(req.userId!, req.params.id)
  res.json({ success: true, alerts })
}))

export default router
