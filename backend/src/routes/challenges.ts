import { Router } from 'express'
import { ChallengeService } from '../services/challenge.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

router.post('/start', asyncHandler(async (req: AuthRequest, res) => {
  const challenge = await ChallengeService.startChallenge(req.userId!, req.body.type, req.body.duration)
  res.status(201).json({ success: true, challenge })
}))

router.get('/active', asyncHandler(async (req: AuthRequest, res) => {
  const challenge = await ChallengeService.getActiveChallenge(req.userId!)
  res.json({ success: true, challenge })
}))

router.get('/stats', asyncHandler(async (req: AuthRequest, res) => {
  const stats = await ChallengeService.getChallengeStats(req.userId!)
  res.json({ success: true, stats })
}))

router.post('/:id/update', asyncHandler(async (req: AuthRequest, res) => {
  const result = await ChallengeService.updateChallengeDays(req.userId!, req.params.id)
  res.json({ success: true, ...result })
}))

export default router
