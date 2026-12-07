import { describe, expect, it } from 'vitest'
import { aggregateExpenseRecords, compareLatestMonthToPreviousAverage, formatCompactInr } from './analyticsMetrics'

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

  it('builds category and day totals from the individual expense records', () => {
    const expenses = [
      {
        id: 'expense-1',
        createdBy: 'user-1',
        amount: 1200,
        currency: 'INR',
        category: 'food',
        main_category: 'Food & Dining',
        sub_category: 'Groceries',
        description: 'Groceries',
        date: new Date(2026, 11, 7, 9).toISOString(),
      },
      {
        id: 'expense-2',
        createdBy: 'user-1',
        amount: 800,
        currency: 'INR',
        category: 'transport',
        main_category: 'Transport',
        description: 'Taxi',
        date: new Date(2026, 11, 7, 18).toISOString(),
      },
      {
        id: 'expense-3',
        createdBy: 'user-1',
        amount: 300,
        currency: 'INR',
        category: 'food',
        main_category: 'Food & Dining',
        description: 'Lunch',
        date: new Date(2026, 11, 6, 12).toISOString(),
      },
    ]

    const result = aggregateExpenseRecords(expenses)

    expect(result.totalExpense).toBe(2300)
    expect(result.categories['Food & Dining']).toMatchObject({ count: 2, total: 1500 })
    expect(result.categories.Transport).toMatchObject({ count: 1, total: 800 })
    expect(result.dailySpending.map(({ date, totalExpense, transactionCount }) => ({
      date,
      totalExpense,
      transactionCount,
    }))).toEqual([
      { date: '2026-12-07', totalExpense: 2000, transactionCount: 2 },
      { date: '2026-12-06', totalExpense: 300, transactionCount: 1 },
    ])
  })
})
