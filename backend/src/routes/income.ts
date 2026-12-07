import { Router } from 'express'
import { IncomeService } from '../services/income.service'
import { CreateIncomeSchema, GetIncomeSchema, UpdateIncomeSchema } from '../validators/schemas'
import { asyncHandler, AppError } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// CREATE INCOME
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = CreateIncomeSchema.parse(req.body)
  const income = await IncomeService.createIncome(req.userId!, data)
  res.status(201).json({ success: true, income })
}))

// GET ALL INCOME
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const { startDate, endDate, skip, limit } = GetIncomeSchema.parse(req.query)
  const incomes = await IncomeService.getIncomes(req.userId!, {
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
    skip,
    limit,
  })
  res.json({ success: true, incomes })
}))

// GET INCOME BY ID
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const { Income } = await import('../models.js')
  const income = await Income.findById(req.params.id)
  if (!income || income.userId.toString() !== req.userId) {
    throw new AppError('Not found', 404)
  }
  res.json({ success: true, income })
}))

// UPDATE INCOME
router.patch('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const data = UpdateIncomeSchema.parse(req.body)
  const income = await IncomeService.updateIncome(req.userId!, req.params.id, data)
  res.json({ success: true, income })
}))

// DELETE INCOME
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const { Income } = await import('../models.js')
  const income = await Income.findById(req.params.id)
  if (!income || income.userId.toString() !== req.userId) {
    throw new AppError('Not found', 404)
  }
  await Income.deleteOne({ _id: req.params.id })
  res.json({ success: true })
}))

export default router
