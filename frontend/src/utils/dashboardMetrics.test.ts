import { describe, expect, it } from 'vitest'
import {
  calculateSavingsRate,
  getCurrencyChangeTrend,
  getPercentageChangeTrend,
  getPercentagePointTrend,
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
})
