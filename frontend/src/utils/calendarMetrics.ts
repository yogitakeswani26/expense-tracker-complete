export interface CalendarDayRecord {
  dayOfMonth: number
  totalExpense: number
  transactionCount: number
}

export interface CalendarDayExpense {
  date: number
  amount: number
  transactions: number
}

export function mapCalendarDays(
  days: readonly CalendarDayRecord[],
  daysInMonth: number,
): Record<number, CalendarDayExpense> {
  const expenses: Record<number, CalendarDayExpense> = {}

  for (let day = 1; day <= daysInMonth; day++) {
    expenses[day] = { date: day, amount: 0, transactions: 0 }
  }

  for (const day of days) {
    if (
      !Number.isInteger(day.dayOfMonth) ||
      day.dayOfMonth < 1 ||
      day.dayOfMonth > daysInMonth ||
      !Number.isFinite(day.totalExpense) ||
      !Number.isInteger(day.transactionCount) ||
      day.transactionCount < 0
    ) {
      throw new Error('Invalid calendar day data')
    }

    expenses[day.dayOfMonth] = {
      date: day.dayOfMonth,
      amount: day.totalExpense,
      transactions: day.transactionCount,
    }
  }

  return expenses
}
