import { describe, expect, it } from 'vitest'
import { mapCalendarDays } from './calendarMetrics'

describe('mapCalendarDays', () => {
  it('maps the backend calendar response to day totals and transaction counts', () => {
    const expenses = mapCalendarDays([
      { dayOfMonth: 7, totalExpense: 199, transactionCount: 1 },
    ], 31)

    expect(expenses[7]).toEqual({ date: 7, amount: 199, transactions: 1 })
    expect(expenses[8]).toEqual({ date: 8, amount: 0, transactions: 0 })
  })

  it('rejects invalid day data instead of showing misleading zeroes', () => {
    expect(() => mapCalendarDays([
      { dayOfMonth: 32, totalExpense: 199, transactionCount: 1 },
    ], 31)).toThrow('Invalid calendar day data')
  })
})
