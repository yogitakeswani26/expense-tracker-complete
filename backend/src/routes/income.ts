import { Router } from 'express'
import { IncomeService } from '../services/income.service.js'
import { CreateIncomeSchema, UpdateIncomeSchema } from '../validators/schemas.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authenticateToken, AuthRequest } from '../middleware/auth.js'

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
  const { startDate, endDate, skip = 0, limit = 50 } = req.query
  const incomes = await IncomeService.getIncomes(req.userId!, {
    startDate: startDate ? new Date(startDate as string) : undefined,
    endDate: endDate ? new Date(endDate as string) : undefined,
    skip: parseInt(skip as string) || 0,
    limit: parseInt(limit as string) || 50,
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
