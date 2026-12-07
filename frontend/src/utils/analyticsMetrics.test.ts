import { describe, expect, it } from 'vitest'
import { compareLatestMonthToPreviousAverage, formatCompactInr } from './analyticsMetrics'

describe('analytics metrics', () => {
  it('compares the latest month to prior months without including it in its own baseline', () => {
    expect(compareLatestMonthToPreviousAverage([
      { expense: 40000 },
      { expense: 0 },
      { expense: 50000 },
    ])).toMatchObject({
      currentExpense: 50000,
      previousAverage: 20000,
      percentChange: 150,
      direction: 'increasing',
      label: '+150% vs prior-month average',
    })
  })

  it('labels spending after a zero baseline as new instead of showing an arbitrary percentage', () => {
    expect(compareLatestMonthToPreviousAverage([
      { expense: 0 },
      { expense: 49000 },
    ])).toMatchObject({
      currentExpense: 49000,
      previousAverage: 0,
      percentChange: null,
      direction: 'new',
      label: 'New spending',
    })
  })

  it('does not claim a trend without at least two months', () => {
    expect(compareLatestMonthToPreviousAverage([{ expense: 49000 }])).toMatchObject({
      direction: 'insufficient',
      label: 'Not enough history',
    })
  })

  it('formats zero and sub-thousand values without a misleading K suffix', () => {
    expect(formatCompactInr(0)).toBe('₹0')
    expect(formatCompactInr(850)).toBe('₹850')
    expect(formatCompactInr(49000)).toBe('₹49.0K')
  })
})
