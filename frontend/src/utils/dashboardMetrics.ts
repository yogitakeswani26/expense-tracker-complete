export type TrendTone = 'positive' | 'negative' | 'neutral'

export interface TrendComparison {
  label: string
  tone: TrendTone
}

export interface DashboardMonth {
  month: string
  expenses: number
  savings: number
}

export function summarizeDashboardMonths(months: DashboardMonth[]) {
  const bestMonth = months.reduce<DashboardMonth | undefined>(
    (best, month) => !best || month.savings > best.savings ? month : best,
    undefined,
  )

  return {
    totalExpenses: months.reduce((total, month) => total + month.expenses, 0),
    netSavings: months.reduce((total, month) => total + month.savings, 0),
    bestSavingMonth: bestMonth && bestMonth.savings > 0 ? bestMonth.month : null,
  }
}

export function calculateGoalProgress(currentAmount: number, targetAmount: number): number {
  if (!Number.isFinite(currentAmount) || !Number.isFinite(targetAmount) || targetAmount <= 0) return 0
  return Math.min(100, Math.max(0, (currentAmount / targetAmount) * 100))
}

export function calculateSavingsRate(income: number, expenses: number): number | null {
  if (!Number.isFinite(income) || income <= 0 || !Number.isFinite(expenses)) return null
  return ((income - expenses) / income) * 100
}

export function getPercentageChangeTrend(
  current: number,
  previous: number | undefined,
  increaseIsPositive: boolean,
): TrendComparison {
  if (previous === undefined || !Number.isFinite(previous) || !Number.isFinite(current)) {
    return { label: 'No prior month', tone: 'neutral' }
  }
  if (current === previous) return { label: 'No change', tone: 'neutral' }
  if (previous === 0) return { label: 'New this month', tone: 'neutral' }

  const change = ((current - previous) / Math.abs(previous)) * 100
  if (Math.abs(change) < 0.5) return { label: 'No change', tone: 'neutral' }

  const increased = change > 0
  return {
    label: `${increased ? '+' : ''}${Math.round(change)}% vs last month`,
    tone: increased === increaseIsPositive ? 'positive' : 'negative',
  }
}

export function getCurrencyChangeTrend(
  current: number,
  previous: number | undefined,
): TrendComparison {
  if (previous === undefined || !Number.isFinite(previous) || !Number.isFinite(current)) {
    return { label: 'No prior month', tone: 'neutral' }
  }

  const change = current - previous
  if (Math.abs(change) < 0.005) return { label: 'No change', tone: 'neutral' }

  const amount = Math.round(Math.abs(change)).toLocaleString('en-IN')
  return {
    label: `${change > 0 ? '+' : '-'}₹${amount} vs last month`,
    tone: change > 0 ? 'positive' : 'negative',
  }
}

export function getPercentagePointTrend(
  current: number | null,
  previous: number | null | undefined,
): TrendComparison {
  if (current === null || previous === undefined || previous === null) {
    return { label: 'No prior month', tone: 'neutral' }
  }

  const change = current - previous
  if (Math.abs(change) < 0.05) return { label: 'No change', tone: 'neutral' }

  return {
    label: `${change > 0 ? '+' : ''}${change.toFixed(1)} pp vs last month`,
    tone: change > 0 ? 'positive' : 'negative',
  }
}

export function formatInr(value: number): string {
  return `₹${Math.round(value).toLocaleString('en-IN')}`
}
