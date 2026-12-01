import { Router } from 'express'
import { DiaryService } from '../services/diary.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const entry = await DiaryService.addEntry(req.userId!, req.body.entry, req.body.mood, req.body.amount)
  res.status(201).json({ success: true, entry })
}))

router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const days = parseInt(req.query.days as string) || 30
  const entries = await DiaryService.getEntries(req.userId!, days)
  res.json({ success: true, entries })
}))

router.get('/today', asyncHandler(async (req: AuthRequest, res) => {
  const entry = await DiaryService.getTodayEntry(req.userId!)
  res.json({ success: true, entry })
}))

export default router
