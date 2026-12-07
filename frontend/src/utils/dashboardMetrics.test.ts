import { describe, expect, it } from 'vitest'
import {
  calculateGoalProgress,
  calculateSavingsRate,
  getCurrencyChangeTrend,
  getPercentageChangeTrend,
  getPercentagePointTrend,
  summarizeDashboardMonths,
} from './dashboardMetrics'

describe('dashboard metrics', () => {
  it('calculates savings rate from income and expenses', () => {
    expect(calculateSavingsRate(50000, 49000)).toBe(2)
    expect(calculateSavingsRate(0, 100)).toBeNull()
  })

  it('compares income and expenses to the previous month', () => {
    expect(getPercentageChangeTrend(50000, 40000, true)).toEqual({
      label: '+25% vs last month',
      tone: 'positive',
    })
    expect(getPercentageChangeTrend(49000, 35000, false).tone).toBe('negative')
  })

  it('avoids misleading percentages when the previous month is zero', () => {
    expect(getPercentageChangeTrend(50000, 0, true)).toEqual({
      label: 'New this month',
      tone: 'neutral',
    })
  })

  it('shows balance and savings-rate changes using their actual units', () => {
    expect(getCurrencyChangeTrend(1000, 0).label).toBe('+₹1,000 vs last month')
    expect(getPercentagePointTrend(2, 1).label).toBe('+1.0 pp vs last month')
  })

  it('summarizes the displayed months and identifies the strongest positive savings month', () => {
    expect(summarizeDashboardMonths([
      { month: 'Jan 26', expenses: 400, savings: 100 },
      { month: 'Feb 26', expenses: 500, savings: -50 },
      { month: 'Mar 26', expenses: 300, savings: 200 },
    ])).toEqual({
      totalExpenses: 1200,
      netSavings: 250,
      bestSavingMonth: 'Mar 26',
    })
    expect(summarizeDashboardMonths([{ month: 'Apr 26', expenses: 100, savings: -20 }]).bestSavingMonth).toBeNull()
  })

  it('clamps savings-goal progress and handles invalid targets', () => {
    expect(calculateGoalProgress(50, 200)).toBe(25)
    expect(calculateGoalProgress(250, 200)).toBe(100)
    expect(calculateGoalProgress(50, 0)).toBe(0)
  })
})
