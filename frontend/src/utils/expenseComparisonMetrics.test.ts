import { describe, expect, it } from 'vitest'
import { getPercentageChange } from './expenseComparisonMetrics'

describe('expense comparison metrics', () => {
  it('does not invent a percentage when the previous amount is zero', () => {
    expect(getPercentageChange(0, 49000)).toBeNull()
    expect(getPercentageChange(0, 0)).toBe(0)
  })

  it('calculates changes against a non-zero previous amount', () => {
    expect(getPercentageChange(100, 125)).toBe(25)
    expect(getPercentageChange(100, 75)).toBe(-25)
  })
})
