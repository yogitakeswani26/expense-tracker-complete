import type { ExpenseClassification } from './expenseClassification'

export interface SpendingOpportunityInput {
  category: string
  amount: number
  type: ExpenseClassification
}

export interface CategoryOpportunity {
  category: string
  amount: number
  transactionCount: number
}

export interface SpendingOpportunities {
  wants: Array<CategoryOpportunity & { targetSavings: number }>
  unclassified: CategoryOpportunity[]
  targetSavings: number
}

export function getSpendingOpportunities(
  expenses: readonly SpendingOpportunityInput[],
  targetRate = 0.1,
): SpendingOpportunities {
  const grouped = new Map<string, CategoryOpportunity & { type: ExpenseClassification }>()

  for (const expense of expenses) {
    const key = `${expense.type}:${expense.category}`
    const group = grouped.get(key) ?? {
      category: expense.category,
      amount: 0,
      transactionCount: 0,
      type: expense.type,
    }

    group.amount += expense.amount
    group.transactionCount++
    grouped.set(key, group)
  }

  const sortedByAmount = [...grouped.values()].sort((a, b) => b.amount - a.amount)
  const wants = sortedByAmount
    .filter((group) => group.type === 'want')
    .slice(0, 3)
    .map((group) => ({
      category: group.category,
      amount: group.amount,
      transactionCount: group.transactionCount,
      targetSavings: Math.round(group.amount * targetRate),
    }))
  const unclassified = sortedByAmount
    .filter((group) => group.type === 'unclassified')
    .slice(0, 3)
    .map(({ category, amount, transactionCount }) => ({ category, amount, transactionCount }))

  return {
    wants,
    unclassified,
    targetSavings: wants.reduce((sum, group) => sum + group.targetSavings, 0),
  }
}
