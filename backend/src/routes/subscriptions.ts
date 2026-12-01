import { Router } from 'express'
import { SubscriptionService } from '../services/subscription.service'
import { asyncHandler, AppError } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const sub = await SubscriptionService.createSubscription(req.userId!, req.body)
  res.status(201).json({ success: true, subscription: sub })
}))

router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const subs = await SubscriptionService.getSubscriptions(req.userId!)
  const monthly = await SubscriptionService.getMonthlyCost(req.userId!)
  const yearly = await SubscriptionService.getYearlyCost(req.userId!)
  res.json({ success: true, subscriptions: subs, monthlyCost: monthly, yearlyCost: yearly })
}))

router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  await SubscriptionService.cancelSubscription(req.userId!, req.params.id)
  res.json({ success: true })
}))

export default router
