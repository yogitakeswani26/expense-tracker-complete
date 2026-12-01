import { HealthScore, Expense, Income, Budget } from '../models'
import { ExpenseService } from './expense.service'
import { IncomeService } from './income.service'
import Decimal from 'decimal.js'

export class HealthScoreService {
  static async calculateScore(userId: string) {
    const now = new Date()
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    const totalIncome = await IncomeService.getTotalIncome(userId)
    const totalExpense = await ExpenseService.getTotalSpent(userId)
    const budgets = await Budget.find({ userId })

    // Calculate components
    const savingRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0
    const budgetDiscipline = await this.calculateBudgetDiscipline(userId)
    const spendingBehaviour = await this.calculateSpendingBehaviour(userId)
    const debtStatus = 100 // Default, would need debt tracking

    const score = Math.round((savingRate + budgetDiscipline + spendingBehaviour + debtStatus) / 4)

    const healthScore = new HealthScore({
      userId,
      score: Math.min(100, score),
      savingRate: Math.min(100, savingRate),
      budgetDiscipline,
      spendingBehaviour,
      debtStatus,
      month,
    })

    await healthScore.save()
    return healthScore
  }

  private static async calculateBudgetDiscipline(userId: string) {
    const budgets = await Budget.find({ userId })
    if (budgets.length === 0) return 50

    let disciplineScore = 0
    for (const budget of budgets) {
      const spent = await ExpenseService.getTotalSpent(userId)
      const limit = budget.limit instanceof Decimal ? budget.limit.toNumber() : Number(budget.limit)
      const percentage = (spent / limit) * 100

      if (percentage <= 100) disciplineScore += 100
      else if (percentage <= 120) disciplineScore += 70
      else disciplineScore += 30
    }

    return Math.round(disciplineScore / budgets.length)
  }

  private static async calculateSpendingBehaviour(userId: string) {
    const expenses = await Expense.find({ userId })
    const categories = new Set(expenses.map((e) => e.category))

    if (categories.size === 0) return 50
    if (categories.size > 10) return 70
    if (categories.size > 5) return 85
    return 95
  }

  static async getLatestScore(userId: string) {
    return await HealthScore.findOne({ userId }).sort({ createdAt: -1 })
  }
}
