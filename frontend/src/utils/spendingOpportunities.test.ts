import { describe, expect, it } from 'vitest'
import { getSpendingOpportunities } from './spendingOpportunities'

describe('getSpendingOpportunities', () => {
  it('suggests a modest savings target from actual wants and groups transactions by category', () => {
    const opportunities = getSpendingOpportunities([
      { category: 'shopping', amount: 1000, type: 'want' },
      { category: 'shopping', amount: 400, type: 'want' },
      { category: 'health', amount: 5000, type: 'need' },
    ])

    expect(opportunities.wants).toEqual([
      { category: 'shopping', amount: 1400, transactionCount: 2, targetSavings: 140 },
    ])
    expect(opportunities.targetSavings).toBe(140)
  })

  it('flags unclassified spending for review without claiming it can be saved', () => {
    const opportunities = getSpendingOpportunities([
      { category: 'other', amount: 35000, type: 'unclassified' },
    ])

    expect(opportunities.unclassified).toEqual([
      { category: 'other', amount: 35000, transactionCount: 1 },
    ])
    expect(opportunities.targetSavings).toBe(0)
  })
})
