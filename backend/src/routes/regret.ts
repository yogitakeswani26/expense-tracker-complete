import { Router } from 'express'
import { RegretService } from '../services/regret.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { CreateRegretSchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = CreateRegretSchema.parse(req.body)
  const regret = await RegretService.addRegret(req.userId!, data)
  res.status(201).json({ success: true, regret })
}))

router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const regrets = await RegretService.getRegrets(req.userId!)
  res.json({ success: true, regrets })
}))

router.get('/stats', asyncHandler(async (req: AuthRequest, res) => {
  const stats = await RegretService.getRegretStats(req.userId!)
  res.json({ success: true, stats })
}))

export default router
