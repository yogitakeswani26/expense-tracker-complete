export interface MonthlyExpense {
  expense: number
}

export type ExpenseTrendDirection = 'increasing' | 'decreasing' | 'stable' | 'new' | 'insufficient'

export interface ExpenseTrend {
  currentExpense: number
  previousAverage: number | null
  percentChange: number | null
  direction: ExpenseTrendDirection
  label: string
}

export function compareLatestMonthToPreviousAverage(months: MonthlyExpense[]): ExpenseTrend {
  const expenses = months
    .map(({ expense }) => Number(expense))
    .filter(Number.isFinite)
  const currentExpense = expenses[expenses.length - 1] ?? 0

  if (expenses.length < 2) {
    return {
      currentExpense,
      previousAverage: null,
      percentChange: null,
      direction: 'insufficient',
      label: 'Not enough history',
    }
  }

  const previousMonths = expenses.slice(0, -1)
  const previousAverage = previousMonths.reduce((sum, expense) => sum + expense, 0) / previousMonths.length

  if (previousAverage <= 0) {
    return {
      currentExpense,
      previousAverage,
      percentChange: null,
      direction: currentExpense > 0 ? 'new' : 'stable',
      label: currentExpense > 0 ? 'New spending' : 'No spending',
    }
  }

  const percentChange = ((currentExpense - previousAverage) / previousAverage) * 100
  const direction = Math.abs(percentChange) < 5
    ? 'stable'
    : percentChange > 0
      ? 'increasing'
      : 'decreasing'

  return {
    currentExpense,
    previousAverage,
    percentChange,
    direction,
    label: direction === 'stable'
      ? 'Near previous average'
      : `${percentChange > 0 ? '+' : ''}${Math.round(percentChange)}% vs prior-month average`,
  }
}

export function formatCompactInr(value: number): string {
  if (!Number.isFinite(value)) return '₹0'
  if (Math.abs(value) < 1000) {
    return `₹${Math.round(value).toLocaleString('en-IN')}`
  }
  return `₹${(value / 1000).toFixed(1)}K`
}
