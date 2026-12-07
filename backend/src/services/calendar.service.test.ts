import { afterEach, describe, expect, it, jest } from '@jest/globals'
import { CalendarService, MonthCalendar } from './calendar.service'

const makeMonthCalendar = (amounts: number[]): MonthCalendar => ({
  month: 1,
  year: 2026,
  monthName: 'January',
  totalExpense: amounts.reduce((sum, amount) => sum + amount, 0),
  averageDaily: 0,
  highestDay: { date: '2026-01-01', amount: Math.max(...amounts) },
  lowestDay: { date: '2026-01-01', amount: Math.min(...amounts) },
  days: amounts.map((totalExpense, index) => ({
    date: `2026-01-${String(index + 1).padStart(2, '0')}`,
    dayOfMonth: index + 1,
    dayOfWeek: 'Thursday',
    totalExpense,
    transactionCount: 0,
    transactions: [],
    hasExpenses: totalExpense > 0,
  })),
})

describe('CalendarService.getHeatmapData', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('returns finite intensities when every day has the same spending', async () => {
    jest.spyOn(CalendarService, 'getMonthExpenses').mockResolvedValue(makeMonthCalendar([12, 12]))

    const heatmap = await CalendarService.getHeatmapData('user-id', 1, 2026)

    expect(heatmap.map((day) => day.intensity)).toEqual([1, 1])
  })

  it('returns zero intensity when there is no spending', async () => {
    jest.spyOn(CalendarService, 'getMonthExpenses').mockResolvedValue(makeMonthCalendar([0, 0]))

    const heatmap = await CalendarService.getHeatmapData('user-id', 1, 2026)

    expect(heatmap.map((day) => day.intensity)).toEqual([0, 0])
  })
})
