import { Router } from 'express'
import { NoBuyService } from '../services/nobuy.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const item = await NoBuyService.addItem(req.userId!, req.body.name, req.body.price, req.body.category, req.body.priority)
  res.status(201).json({ success: true, item })
}))

router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const items = await NoBuyService.getItems(req.userId!)
  const saved = await NoBuyService.getMoneySaved(req.userId!)
  res.json({ success: true, items, moneySaved: saved })
}))

router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  await NoBuyService.removeItem(req.userId!, req.params.id)
  res.json({ success: true })
}))

export default router
