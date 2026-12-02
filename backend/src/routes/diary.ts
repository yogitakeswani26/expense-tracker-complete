import { Router } from 'express'
import { DiaryService } from '../services/diary.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const { title, content, mood, amount } = req.body
  if (!title || !content) {
    return res.status(400).json({ success: false, message: 'Title and content are required' })
  }
  const entry = await DiaryService.addEntry(req.userId!, title, content, mood, amount)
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

router.patch('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const { title, content } = req.body
  if (!title || !content) {
    return res.status(400).json({ success: false, message: 'Title and content are required' })
  }
  const entry = await DiaryService.updateEntry(req.userId!, req.params.id, title, content)
  res.json({ success: true, entry })
}))

router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const result = await DiaryService.deleteEntry(req.userId!, req.params.id)
  res.json(result)
}))

export default router
