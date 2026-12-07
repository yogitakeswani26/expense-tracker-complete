import { Router } from 'express'
import { SettlementService } from '../services/settlement.service'
import { CreateSettlementSchema, SettlePaymentSchema } from '../validators/schemas'
import { asyncHandler, AppError } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { Family } from '../models'

const router = Router()
router.use(authenticateToken)

// CREATE SETTLEMENT
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = CreateSettlementSchema.parse(req.body)
  if (data.fromUserId !== req.userId && data.toUserId !== req.userId) {
    throw new AppError('Settlement must include the authenticated user', 403)
  }
  const family = await Family.findOne({
    _id: data.familyId,
    $and: [
      { 'members.userId': data.fromUserId },
      { 'members.userId': data.toUserId },
      { 'members.userId': req.userId },
    ],
  })
  if (!family) throw new AppError('Settlement participants must belong to this family', 403)
  const settlement = await SettlementService.createSettlement(req.userId!, data)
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
  const data = SettlePaymentSchema.parse(req.body)
  const settlement = await SettlementService.settlePayment(req.userId!, req.params.id, data)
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
