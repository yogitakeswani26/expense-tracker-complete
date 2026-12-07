import { describe, expect, it } from 'vitest'
import { normalizeIncomeRecord } from './incomeMetrics'

describe('normalizeIncomeRecord', () => {
  it('uses the database ID when the API response has no id alias', () => {
    const income = normalizeIncomeRecord({
      _id: 'income-id',
      userId: 'user-id',
      amount: 125,
      currency: 'INR',
      source: 'salary',
      date: '2026-12-07T00:00:00.000Z',
    })

    expect(income.id).toBe('income-id')
  })

  it('rejects records without an ID instead of making an invalid delete request', () => {
    expect(() => normalizeIncomeRecord({
      userId: 'user-id',
      amount: 125,
      currency: 'INR',
      source: 'salary',
      date: '2026-12-07T00:00:00.000Z',
    })).toThrow('Income response is missing its record ID')
  })
})
