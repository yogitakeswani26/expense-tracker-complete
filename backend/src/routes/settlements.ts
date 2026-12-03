import { Router } from 'express'
import { SettlementService } from '../services/settlement.service'
import { CreateSettlementSchema } from '../validators/schemas'
import { asyncHandler, AppError } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// CREATE SETTLEMENT
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = CreateSettlementSchema.parse(req.body)
  const { familyId } = req.body
  const settlement = await SettlementService.createSettlement(req.userId!, { ...data, familyId })
  res.status(201).json({ success: true, settlement })
}))

// GET PENDING SETTLEMENTS
router.get('/pending', asyncHandler(async (req: AuthRequest, res) => {
  const settlements = await SettlementService.getPendingSettlements(req.userId!)
  res.json({ success: true, settlements })
}))

// GET ALL SETTLEMENTS
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const settlements = await SettlementService.getAllSettlements(req.userId!)
  res.json({ success: true, settlements })
}))

// SETTLE PAYMENT
router.post('/:id/settle', asyncHandler(async (req: AuthRequest, res) => {
  const settlement = await SettlementService.settlePayment(req.userId!, req.params.id, req.body)
  res.json({ success: true, settlement })
}))

// REJECT SETTLEMENT
router.post('/:id/reject', asyncHandler(async (req: AuthRequest, res) => {
  const settlement = await SettlementService.rejectSettlement(req.userId!, req.params.id)
  res.json({ success: true, settlement })
}))

// GET SETTLEMENT SUMMARY
router.get('/summary', asyncHandler(async (req: AuthRequest, res) => {
  const summary = await SettlementService.getSettlementSummary(req.userId!)
  res.json({ success: true, summary })
}))

export default router
