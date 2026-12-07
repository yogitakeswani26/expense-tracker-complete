import { Router } from 'express'
import { AnalyticsService } from '../services/analytics.service'
import { WeeklySummaryService } from '../services/weekly-summary.service'
import { ExpenseComparisonService } from '../services/expense-comparison.service'
import { SpendingInsightService } from '../services/spending-insight.service'
import { GetAnalyticsSchema, GetAnalyticsTrendSchema, GetWeeklySummarySchema } from '../validators/schemas'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// GET DASHBOARD OVERVIEW
router.get('/overview', asyncHandler(async (req: AuthRequest, res) => {
  const overview = await AnalyticsService.getDashboardOverview(req.userId!)
  res.json({ success: true, overview })
}))

// GET SPENDING BREAKDOWN
router.get('/spending', asyncHandler(async (req: AuthRequest, res) => {
  const { startDate, endDate } = GetAnalyticsSchema.parse(req.query)
  const breakdown = await AnalyticsService.getSpendingBreakdown(req.userId!, {
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  })
  res.json({ success: true, breakdown })
}))

// GET CATEGORY ANALYSIS
router.get('/categories', asyncHandler(async (req: AuthRequest, res) => {
  const { startDate, endDate } = GetAnalyticsSchema.parse(req.query)
  const categories = await AnalyticsService.getCategoryAnalysis(req.userId!, {
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  })
  res.json({ success: true, categories })
}))

// GET MONTHLY TREND
router.get('/trends', asyncHandler(async (req: AuthRequest, res) => {
  const { months } = GetAnalyticsTrendSchema.parse(req.query)
  const trends = await AnalyticsService.getMonthlyTrend(req.userId!, months)
  res.json({ success: true, trends })
}))

router.get('/weekdays', asyncHandler(async (req: AuthRequest, res) => {
  const { months } = GetAnalyticsTrendSchema.parse(req.query)
  const weekdays = await AnalyticsService.getSpendByWeekday(req.userId!, months)
  res.json({ success: true, weekdays })
}))

// GET AI INSIGHTS
router.get('/insights', asyncHandler(async (req: AuthRequest, res) => {
  const insights = await SpendingInsightService.generateInsights(req.userId!)
  res.json({ success: true, insights })
}))

// GET BUDGET STATUS
router.get('/budget-status', asyncHandler(async (req: AuthRequest, res) => {
  const status = await AnalyticsService.getBudgetStatus(req.userId!)
  res.json({ success: true, status })
}))

// GET SPEND SUMMARY
router.get('/summary', asyncHandler(async (req: AuthRequest, res) => {
  const { startDate, endDate } = GetAnalyticsSchema.parse(req.query)
  const summary = await AnalyticsService.getSpendSummary(req.userId!, {
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  })
  res.json({ success: true, summary })
}))

// GET WEEKLY SUMMARY
router.get('/weekly', asyncHandler(async (req: AuthRequest, res) => {
  const { week } = GetWeeklySummarySchema.parse({ week: req.query.weekNumber })
  const summary = await WeeklySummaryService.getWeeklySummary(req.userId!, week)
  res.json({ success: true, summary })
}))

// GET EXPENSE COMPARISON
router.get('/comparison', asyncHandler(async (req: AuthRequest, res) => {
  const now = new Date()
  const month2 = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const previousMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const month1 = `${previousMonthDate.getFullYear()}-${String(previousMonthDate.getMonth() + 1).padStart(2, '0')}`
  const comparison = await ExpenseComparisonService.compareMonths(req.userId!, month1, month2)
  res.json({ success: true, comparison })
}))

export default router
