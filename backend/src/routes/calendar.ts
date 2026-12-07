import { Router } from 'express'
import { CalendarService } from '../services/calendar.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'
import { GetCalendarMonthSchema } from '../validators/schemas'

const router = Router()
router.use(authenticateToken)

// GET CALENDAR FOR MONTH
router.get('/:month', asyncHandler(async (req: AuthRequest, res) => {
  const monthStr = GetCalendarMonthSchema.parse(req.params.month)
  const [year, month] = monthStr.split('-').map(Number)
  const calendar = await CalendarService.getMonthExpenses(req.userId!, month, year)
  res.json({ success: true, calendar })
}))

export default router
