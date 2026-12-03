import { Router } from 'express'
import { GoalService } from '../services/goal.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const { familyId } = req.body
  const goal = await GoalService.createGoal(req.userId!, { ...req.body, familyId })
  res.status(201).json({ success: true, goal })
}))

router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const goals = await GoalService.getGoals(req.userId!)
  res.json({ success: true, goals })
}))

router.post('/:id/add', asyncHandler(async (req: AuthRequest, res) => {
  const goal = await GoalService.addToGoal(req.userId!, req.params.id, req.body.amount)
  res.json({ success: true, goal })
}))

router.get('/:id/progress', asyncHandler(async (req: AuthRequest, res) => {
  const progress = await GoalService.getGoalProgress(req.userId!, req.params.id)
  res.json({ success: true, progress })
}))

export default router
