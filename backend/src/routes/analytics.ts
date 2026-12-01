import { Router } from 'express'
import { AnalyticsService } from '../services/analytics.service.js'
import { GetAnalyticsSchema } from '../validators/schemas.js'
import { asyncHandler } from '../middleware/errorHandler.js'
import { authenticateToken, AuthRequest } from '../middleware/auth.js'

const router = Router()
router.use(authenticateToken)

// GET DASHBOARD OVERVIEW
router.get('/overview', asyncHandler(async (req: AuthRequest, res) => {
  const overview = await AnalyticsService.getDashboardOverview(req.userId!)
  res.json({ success: true, overview })
}))

// GET SPENDING BREAKDOWN
router.get('/spending', asyncHandler(async (req: AuthRequest, res) => {
  const { startDate, endDate } = req.query
  const breakdown = await AnalyticsService.getSpendingBreakdown(req.userId!, {
    startDate: startDate ? new Date(startDate as string) : undefined,
    endDate: endDate ? new Date(endDate as string) : undefined,
  })
  res.json({ success: true, breakdown })
}))

// GET CATEGORY ANALYSIS
router.get('/categories', asyncHandler(async (req: AuthRequest, res) => {
  const { startDate, endDate } = req.query
  const categories = await AnalyticsService.getCategoryAnalysis(req.userId!, {
    startDate: startDate ? new Date(startDate as string) : undefined,
    endDate: endDate ? new Date(endDate as string) : undefined,
  })
  res.json({ success: true, categories })
}))

// GET MONTHLY TREND
router.get('/trends', asyncHandler(async (req: AuthRequest, res) => {
  const { months = '6' } = req.query
  const trends = await AnalyticsService.getMonthlyTrend(req.userId!, parseInt(months as string))
  res.json({ success: true, trends })
}))

// GET AI INSIGHTS
router.get('/insights', asyncHandler(async (req: AuthRequest, res) => {
  const insights = await AnalyticsService.getAIInsights(req.userId!)
  res.json({ success: true, insights })
}))

// GET BUDGET STATUS
router.get('/budget-status', asyncHandler(async (req: AuthRequest, res) => {
  const status = await AnalyticsService.getBudgetStatus(req.userId!)
  res.json({ success: true, status })
}))

// GET SPEND SUMMARY
router.get('/summary', asyncHandler(async (req: AuthRequest, res) => {
  const { startDate, endDate } = req.query
  const summary = await AnalyticsService.getSpendSummary(req.userId!, {
    startDate: startDate ? new Date(startDate as string) : undefined,
    endDate: endDate ? new Date(endDate as string) : undefined,
  })
  res.json({ success: true, summary })
}))

export default router
