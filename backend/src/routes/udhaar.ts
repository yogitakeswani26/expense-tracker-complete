import { Router } from 'express'
import { UdhaarService } from '../services/udhaar.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// CREATE UDHAAR (ADD DEBT/LENDING)
router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const { type, otherUserId, amount, description } = req.body
  const udhaar = await UdhaarService.addUdhaar(req.userId!, type, otherUserId, amount, description)
  res.status(201).json({ success: true, udhaar })
}))

// GET ALL UDHAAR (LIST WITH BALANCE)
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const udhaar = await UdhaarService.getAllUdhaar(req.userId!)
  const balance = await UdhaarService.getBalance(req.userId!)
  res.json({ success: true, udhaar, balance })
}))

// SETTLE UDHAAR
router.put('/:id/settle', asyncHandler(async (req: AuthRequest, res) => {
  const { settledAmount, method } = req.body
  const result = await UdhaarService.settleUdhaar(req.userId!, req.params.id, settledAmount, method)
  res.json({ success: true, result })
}))

export default router
