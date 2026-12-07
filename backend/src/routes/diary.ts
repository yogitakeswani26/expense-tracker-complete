import { Router } from 'express'
import { DiaryService } from '../services/diary.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { CreateDiarySchema, GetDiaryEntriesSchema, UpdateDiarySchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

router.post('/', asyncHandler(async (req: AuthRequest, res) => {
  const data = CreateDiarySchema.parse(req.body)
  const entry = await DiaryService.addEntry(req.userId!, data)
  res.status(201).json({ success: true, entry })
}))

router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const { days } = GetDiaryEntriesSchema.parse(req.query)
  const entries = await DiaryService.getEntries(req.userId!, days)
  res.json({ success: true, entries })
}))

router.get('/today', asyncHandler(async (req: AuthRequest, res) => {
  const entry = await DiaryService.getTodayEntry(req.userId!)
  res.json({ success: true, entry })
}))

router.patch('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const data = UpdateDiarySchema.parse(req.body)
  const entry = await DiaryService.updateEntry(req.userId!, req.params.id, data)
  res.json({ success: true, entry })
}))

router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const result = await DiaryService.deleteEntry(req.userId!, req.params.id)
  res.json(result)
}))

export default router
