import { Router } from 'express'
import { ExpenseService } from '../services/expense.service'
import { CreateExpenseSchema, UpdateExpenseSchema, GetExpensesSchema } from '../validators/schemas'
import { asyncHandler, AppError } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// EXPENSES
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = CreateExpenseSchema.parse(req.body)
  const expense = await ExpenseService.createExpense(req.userId!, data)
  res.status(201).json({ success: true, expense })
}))

router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = GetExpensesSchema.parse(req.query)
  const expenses = await ExpenseService.getExpenses(req.userId!, data)
  res.json({ success: true, expenses })
}))

router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const { Expense } = await import('../models.js')
  const expense = await Expense.findById(req.params.id)
  if (!expense || expense.createdBy.toString() !== req.userId) {
    throw new AppError('Not found', 404)
  }
  res.json({ success: true, expense })
}))

router.patch('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const data = UpdateExpenseSchema.parse(req.body)
  const expense = await ExpenseService.updateExpense(req.userId!, req.params.id, data)
  res.json({ success: true, expense })
}))

router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const { Expense } = await import('../models.js')
  const expense = await Expense.findById(req.params.id)
  if (!expense || expense.createdBy.toString() !== req.userId) {
    throw new AppError('Not found', 404)
  }
  await Expense.updateOne({ _id: req.params.id }, { isDeleted: true, deletedAt: new Date() })
  res.json({ success: true })
}))

export default router
