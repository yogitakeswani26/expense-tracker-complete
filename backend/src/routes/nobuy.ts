import { Router } from 'express'
import { NoBuyService } from '../services/nobuy.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { CreateNoBuyItemSchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = CreateNoBuyItemSchema.parse(req.body)
  const item = await NoBuyService.addItem(req.userId!, data.name, data.price, data.category, data.priority)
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
