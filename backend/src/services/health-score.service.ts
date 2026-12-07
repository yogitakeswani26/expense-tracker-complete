import { HealthScore, Expense, Income, Budget, UdhaarEntry } from '../models'
import { IncomeService } from './income.service'
import { ExpenseService } from './expense.service'
import Decimal from 'decimal.js'

export class HealthScoreService {
  static async calculateScore(userId: string) {
    const now = new Date()
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const totalIncome = await IncomeService.getTotalIncome(userId, startOfMonth, now)
    const totalExpense = await ExpenseService.getTotalSpent(userId, startOfMonth, now)
    const budgets = await Budget.find({ userId, isActive: true })

    // Calculate components
    const savingRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0
    const budgetDiscipline = await this.calculateBudgetDiscipline(userId, budgets, now)
    const spendingBehaviour = await this.calculateSpendingBehaviour(userId, startOfMonth)
    const debts = await UdhaarEntry.find({
      userId,
      settled: false,
      $or: [{ direction: 'owe' }, { borrowFrom: { $exists: true } }],
    })
    const outstandingDebt = debts.reduce((sum, entry) => {
      const amount = entry.amount instanceof Decimal ? entry.amount : new Decimal(String(entry.amount))
      return sum.plus(amount)
    }, new Decimal(0))
    const debtStatus = totalIncome > 0
      ? Math.max(0, 100 - outstandingDebt.div(totalIncome).mul(100).toNumber())
      : outstandingDebt.isZero() ? 100 : 0

    const normalizedSavingRate = Math.max(0, Math.min(100, savingRate))
    const score = Math.round((normalizedSavingRate + budgetDiscipline + spendingBehaviour + debtStatus) / 4)

    const healthScore = await HealthScore.findOneAndUpdate(
      { userId, month },
      {
        $set: {
          score: Math.max(0, Math.min(100, score)),
          savingRate: normalizedSavingRate,
          budgetDiscipline,
          spendingBehaviour,
          debtStatus,
        },
        $setOnInsert: { userId, month },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    )
    return healthScore
  }

  private static async calculateBudgetDiscipline(userId: string, budgets: any[], now: Date) {
    if (budgets.length === 0) return 50

    let disciplineScore = 0
    for (const budget of budgets) {
      const startDate = new Date(now)
      if (budget.period === 'weekly') {
        startDate.setDate(now.getDate() - now.getDay())
        startDate.setHours(0, 0, 0, 0)
      } else if (budget.period === 'monthly') {
        startDate.setDate(1)
        startDate.setHours(0, 0, 0, 0)
      } else {
        startDate.setMonth(0, 1)
        startDate.setHours(0, 0, 0, 0)
      }
      const expenses = await Expense.find({
        createdBy: userId,
        category: budget.category,
        date: { $gte: startDate, $lte: now },
        isDeleted: false,
      })
      const spent = expenses.reduce((sum, expense) => {
        const amount = expense.amount instanceof Decimal ? expense.amount : new Decimal(String(expense.amount))
        return sum.plus(amount)
      }, new Decimal(0)).toNumber()
      const limit = budget.limit instanceof Decimal ? budget.limit.toNumber() : Number(budget.limit)
      const percentage = (spent / limit) * 100

      if (percentage <= 100) disciplineScore += 100
      else if (percentage <= 120) disciplineScore += 70
      else disciplineScore += 30
    }

    return Math.round(disciplineScore / budgets.length)
  }

  private static async calculateSpendingBehaviour(userId: string, startDate: Date) {
    const expenses = await Expense.find({ createdBy: userId, isDeleted: false, date: { $gte: startDate } })
    const categories = new Set(expenses.map((e) => e.category))

    if (categories.size === 0) return 50
    if (categories.size > 10) return 70
    if (categories.size > 5) return 85
    return 95
  }

  static async getLatestScore(userId: string) {
    return await HealthScore.findOne({ userId }).sort({ month: -1, updatedAt: -1, createdAt: -1 })
  }

  static async getScoreHistory(userId: string) {
    const history = await HealthScore.find({ userId }).sort({ month: -1, updatedAt: -1, createdAt: -1 })
    const latestByMonth = new Map<string, (typeof history)[number]>()

    for (const score of history) {
      if (!latestByMonth.has(score.month)) latestByMonth.set(score.month, score)
    }

    return [...latestByMonth.values()].slice(0, 7).reverse()
  }
}
