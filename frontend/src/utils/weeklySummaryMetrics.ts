export interface WeeklyDay {
  day: string
  date: string
  income: number
  expense: number
}

function localDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function recordDateKey(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : localDateKey(date)
}

interface DatedAmount {
  date: string
  amount: number
}

function sumByDate(records: DatedAmount[]) {
  return records.reduce<Record<string, number>>((totals, record) => {
    const key = recordDateKey(record.date)
    const amount = Number(record.amount)
    if (key && Number.isFinite(amount)) totals[key] = (totals[key] || 0) + amount
    return totals
  }, {})
}

export function getWeekStart(currentWeek: number, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const daysSinceMonday = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - daysSinceMonday + currentWeek * 7)
  return start
}

export function buildWeeklyData(startDate: Date, expenses: DatedAmount[], incomes: DatedAmount[]): WeeklyDay[] {
  const expensesByDate = sumByDate(expenses)
  const incomesByDate = sumByDate(incomes)

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + index)
    const key = localDateKey(date)

    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      date: key,
      income: incomesByDate[key] || 0,
      expense: expensesByDate[key] || 0,
    }
  })
}
