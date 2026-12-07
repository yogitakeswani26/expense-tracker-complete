import { Router } from 'express'
import { SubscriptionService } from '../services/subscription.service'
import { asyncHandler, AppError } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { CreateSubscriptionSchema, UpdateSubscriptionSchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = CreateSubscriptionSchema.parse(req.body)
  const sub = await SubscriptionService.createSubscription(req.userId!, data)
  res.status(201).json({ success: true, subscription: sub })
}))

router.patch('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const data = UpdateSubscriptionSchema.parse(req.body)
  const sub = await SubscriptionService.updateSubscription(req.userId!, req.params.id, data)
  res.json({ success: true, subscription: sub })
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
