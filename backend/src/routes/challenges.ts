import { Router } from 'express'
import { ChallengeService } from '../services/challenge.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { GetChallengeHistorySchema, StartChallengeSchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

router.post('/start', asyncHandler(async (req: AuthRequest, res) => {
  const { type, duration } = StartChallengeSchema.parse(req.body)
  const challenge = await ChallengeService.startChallenge(req.userId!, type, duration)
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

router.get('/history', asyncHandler(async (req: AuthRequest, res) => {
  const { limit } = GetChallengeHistorySchema.parse(req.query)
  const challenges = await ChallengeService.getChallengeHistory(req.userId!, limit)
  res.json({ success: true, challenges })
}))

router.get('/leaderboard', asyncHandler(async (req: AuthRequest, res) => {
  const type = req.query.type as string | undefined
  const leaderboard = await ChallengeService.getLeaderboard(type)
  res.json({ success: true, leaderboard })
}))

router.get('/streak', asyncHandler(async (req: AuthRequest, res) => {
  const streak = await ChallengeService.getUserStreak(req.userId!)
  res.json({ success: true, streak })
}))

router.post('/:id/update', asyncHandler(async (req: AuthRequest, res) => {
  const result = await ChallengeService.updateChallengeDays(req.userId!, req.params.id)
  res.json({ success: true, ...result })
}))

export default router
