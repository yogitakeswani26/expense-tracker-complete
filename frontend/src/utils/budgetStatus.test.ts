import { describe, expect, it } from 'vitest'
import { normalizeBudgetStatuses } from './budgetStatus'

describe('normalizeBudgetStatuses', () => {
  it('fills legacy analytics fields from budget records', () => {
    expect(normalizeBudgetStatuses(
      [{ category: 'food', limit: 1000, spent: 850, percentage: 85, alert: true, isExceeded: false }],
      [{ _id: 'budget-1', category: 'food', limit: 1000, period: 'weekly', alertThreshold: 75 }],
    )).toEqual([{
      budgetId: 'budget-1',
      category: 'food',
      limit: 1000,
      spent: 850,
      percentage: 85,
      alert: true,
      isExceeded: false,
      period: 'weekly',
      alertThreshold: 75,
      remaining: 150,
    }])
  })

  it('provides safe defaults when the status API omits optional metadata', () => {
    expect(normalizeBudgetStatuses([{ category: 'food', limit: 1000, spent: 0 }])[0]).toMatchObject({
      budgetId: '',
      category: 'food',
      period: 'monthly',
      alertThreshold: 80,
      remaining: 1000,
      percentage: 0,
      isExceeded: false,
      alert: false,
    })
  })

  it('prefers an exact budget ID when categories and limits are duplicated', () => {
    const [status] = normalizeBudgetStatuses(
      [{ budgetId: 'budget-2', category: 'food', limit: 1000, spent: 0 }],
      [
        { _id: 'budget-1', category: 'food', limit: 1000, period: 'weekly' },
        { _id: 'budget-2', category: 'food', limit: 1000, period: 'yearly' },
      ],
    )

    expect(status.period).toBe('yearly')
  })
})
