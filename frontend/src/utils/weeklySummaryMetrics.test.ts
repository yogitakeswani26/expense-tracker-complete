import { describe, expect, it } from 'vitest'
import { buildWeeklyData, getWeekStart } from './weeklySummaryMetrics'

describe('weekly summary metrics', () => {
  it('starts the current week on Monday, including when today is Sunday', () => {
    const sunday = new Date(2026, 11, 13, 12)

    expect(getWeekStart(0, sunday).toDateString()).toBe(new Date(2026, 11, 7).toDateString())
  })

  it('aggregates income and expenses on their actual dates instead of repeating weekly totals', () => {
    const monday = new Date(2026, 11, 7)
    const tuesday = new Date(2026, 11, 8)
    const weeklyData = buildWeeklyData(monday, [
      { date: monday.toISOString(), amount: 25 },
      { date: monday.toISOString(), amount: 15 },
    ], [
      { date: tuesday.toISOString(), amount: 100 },
    ])

    expect(weeklyData[0]).toMatchObject({ day: 'Mon', date: '2026-12-07', expense: 40, income: 0 })
    expect(weeklyData[1]).toMatchObject({ day: 'Tue', date: '2026-12-08', expense: 0, income: 100 })
    expect(weeklyData.slice(2).every((day) => day.income === 0 && day.expense === 0)).toBe(true)
  })
})
