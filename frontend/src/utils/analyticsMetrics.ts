import type { CategoryAnalysis, Expense } from '../types'

export interface MonthlyExpense {
  expense: number
}

export interface DailySpending {
  date: string
  totalExpense: number
  transactionCount: number
  transactions: Array<{
    id?: string
    amount: number
    category: string
    subcategory?: string
    description: string
  }>
}

export type ExpenseTrendDirection = 'increasing' | 'decreasing' | 'stable' | 'new' | 'insufficient'

export interface ExpenseTrend {
  currentExpense: number
  previousAverage: number | null
  percentChange: number | null
  direction: ExpenseTrendDirection
  label: string
}

export function aggregateExpenseRecords(expenses: Expense[]): {
  categories: CategoryAnalysis
  dailySpending: DailySpending[]
  totalExpense: number
} {
  const categories: CategoryAnalysis = {}
  const dailySpending = new Map<string, DailySpending>()
  let totalExpense = 0

  for (const expense of expenses) {
    const amount = Number(expense.amount)
    const date = new Date(expense.date)
    if (!Number.isFinite(amount) || !Number.isFinite(date.getTime())) {
      throw new Error('Expense record contains an invalid amount or date')
    }

    const category = expense.main_category?.trim() || expense.category?.trim() || 'Other'
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    totalExpense += amount

    if (!categories[category]) {
      categories[category] = { count: 0, total: 0, average: 0, latest: expense.date, percentage: 0 }
    }
    categories[category].count += 1
    categories[category].total += amount
    if (date.getTime() > new Date(categories[category].latest).getTime()) {
      categories[category].latest = expense.date
    }

    let day = dailySpending.get(dateKey)
    if (!day) {
      day = {
        date: dateKey,
        totalExpense: 0,
        transactionCount: 0,
        transactions: [],
      }
      dailySpending.set(dateKey, day)
    }
    day.totalExpense += amount
    day.transactionCount += 1
    day.transactions.push({
      id: expense.id || expense._id,
      amount,
      category,
      subcategory: expense.sub_category || expense.subcategory,
      description: expense.description,
    })
  }

  for (const category of Object.values(categories)) {
    category.average = category.count > 0 ? category.total / category.count : 0
    category.percentage = totalExpense > 0 ? (category.total / totalExpense) * 100 : 0
  }

  return {
    categories,
    dailySpending: [...dailySpending.values()].sort((a, b) => b.date.localeCompare(a.date)),
    totalExpense,
  }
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
