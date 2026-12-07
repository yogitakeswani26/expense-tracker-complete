import type { Budget, BudgetStatus } from '../types'

type BudgetMetadata = Pick<Budget, 'category' | 'limit'> &
  Partial<Pick<Budget, '_id' | 'id' | 'period' | 'alertThreshold'>>

type BudgetStatusResponse = Partial<BudgetStatus> & Pick<BudgetStatus, 'category' | 'limit' | 'spent'>

const isBudgetPeriod = (period: unknown): period is BudgetStatus['period'] =>
  period === 'weekly' || period === 'monthly' || period === 'yearly'

export function normalizeBudgetStatuses(
  statuses: BudgetStatusResponse[],
  budgetMetadata: BudgetMetadata[] = [],
): BudgetStatus[] {
  const unmatchedBudgets = [...budgetMetadata]

  return statuses.map((status) => {
    const metadataIndexById = status.budgetId
      ? unmatchedBudgets.findIndex((budget) => budget._id === status.budgetId || budget.id === status.budgetId)
      : -1
    const metadataIndex = metadataIndexById >= 0
      ? metadataIndexById
      : unmatchedBudgets.findIndex((budget) =>
        budget.category === status.category && Number(budget.limit) === Number(status.limit),
      )
    const metadata = metadataIndex >= 0 ? unmatchedBudgets.splice(metadataIndex, 1)[0] : undefined
    const limit = Number(status.limit)
    const spent = Number(status.spent)
    const alertThreshold = status.alertThreshold ?? metadata?.alertThreshold ?? 80
    const percentage = status.percentage ?? (limit > 0 ? (spent / limit) * 100 : 0)

    return {
      ...status,
      budgetId: status.budgetId || metadata?._id || metadata?.id || '',
      category: status.category || metadata?.category || 'other',
      period: isBudgetPeriod(status.period)
        ? status.period
        : isBudgetPeriod(metadata?.period)
          ? metadata.period
          : 'monthly',
      limit,
      spent,
      alertThreshold,
      percentage,
      remaining: status.remaining ?? limit - spent,
      isExceeded: status.isExceeded ?? spent > limit,
      alert: status.alert ?? percentage >= alertThreshold,
    }
  })
}
