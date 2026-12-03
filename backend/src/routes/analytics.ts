import { Router } from 'express'
import { AnalyticsService } from '../services/analytics.service'
import { WeeklySummaryService } from '../services/weekly-summary.service'
import { ExpenseComparisonService } from '../services/expense-comparison.service'
import { SpendingInsightService } from '../services/spending-insight.service'
import { GetAnalyticsSchema } from '../validators/schemas'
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
  const { startDate, endDate } = req.query
  const summary = await AnalyticsService.getSpendSummary(req.userId!, {
    startDate: startDate ? new Date(startDate as string) : undefined,
    endDate: endDate ? new Date(endDate as string) : undefined,
  })
  res.json({ success: true, summary })
}))

// GET WEEKLY SUMMARY
router.get('/weekly', asyncHandler(async (req: AuthRequest, res) => {
  const { weekNumber = '0' } = req.query
  const summary = await WeeklySummaryService.getWeeklySummary(req.userId!, parseInt(weekNumber as string))
  res.json({ success: true, summary })
}))

// GET EXPENSE COMPARISON
router.get('/comparison', asyncHandler(async (req: AuthRequest, res) => {
  const comparison = await ExpenseComparisonService.compareMonths(req.userId!, new Date().toISOString().slice(0, 7), '2024-11')
  res.json({ success: true, comparison })
}))

export default router
