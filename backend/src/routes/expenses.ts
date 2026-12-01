import { Router } from 'express'
import { ExpenseService } from '../services/expense.service'
import { CreateExpenseSchema, UpdateExpenseSchema } from '../validators/schemas'
import { asyncHandler, AppError } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()

// All expense routes require authentication
router.use(authenticateToken)

// Create expense
router.post(
  '/',
  asyncHandler(async (req: AuthRequest, res) => {
    const data = CreateExpenseSchema.parse(req.body)
    const expense = await ExpenseService.createExpense(req.userId!, data)

    res.status(201).json({ success: true, expense })
  }),
)

// Get all expenses
router.get(
  '/',
  asyncHandler(async (req: AuthRequest, res) => {
    const { category, month } = req.query

    const expenses = await ExpenseService.getExpenses(req.userId!, {
      category: category as string | undefined,
      month: month ? parseInt(month as string) : undefined,
    })

    res.json({ success: true, expenses })
  }),
)

// Get expense by ID
router.get(
  '/:id',
  asyncHandler(async (req: AuthRequest, res) => {
    const { Expense } = await import('../models.js')
    const expense = await Expense.findById(req.params.id)

    if (!expense) {
      throw new AppError('Expense not found', 404)
    }

    if (expense.createdBy.toString() !== req.userId) {
      throw new AppError('Unauthorized', 403)
    }

    res.json({ success: true, expense })
  }),
)

// Update expense
router.patch(
  '/:id',
  asyncHandler(async (req: AuthRequest, res) => {
    const data = UpdateExpenseSchema.parse(req.body)
    const expense = await ExpenseService.updateExpense(req.userId!, req.params.id, data)

    res.json({ success: true, expense })
  }),
)

// Delete expense
router.delete(
  '/:id',
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await ExpenseService.deleteExpense(req.userId!, req.params.id)
    res.json(result)
  }),
)

// Get analytics
router.get(
  '/analytics/summary',
  asyncHandler(async (req: AuthRequest, res) => {
    const { month } = req.query

    const analytics = await ExpenseService.getAnalytics(
      req.userId!,
      month ? parseInt(month as string) : undefined,
    )

    res.json({ success: true, analytics })
  }),
)

export default router
