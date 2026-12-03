import { Budget, Expense } from '../models'
import { CreateBudgetInput, UpdateBudgetInput } from '../validators/schemas'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export class BudgetService {
  static async createBudget(userId: string, data: CreateBudgetInput & { familyId?: string }) {
    const budget = new Budget({
      familyId: data.familyId,
      userId,
      category: data.category,
      limit: new Decimal(data.limit),
      period: data.period,
      alertThreshold: data.alertThreshold,
      isActive: true,
    })
    await budget.save()
    logger.info(`✅ Budget created: ${budget._id}`)
    return budget
  }

  static async getBudgets(userId: string) {
    const budgets = await Budget.find({ userId, isActive: true }).sort({ createdAt: -1 })
    return budgets
  }

  static async updateBudget(userId: string, budgetId: string, data: UpdateBudgetInput) {
    const budget = await Budget.findById(budgetId)
    if (!budget || budget.userId?.toString() !== userId) {
      throw new Error('Not found')
    }

    if (data.limit) budget.limit = new Decimal(data.limit)
    if (data.period) budget.period = data.period
    if (data.alertThreshold) budget.alertThreshold = data.alertThreshold

    await budget.save()
    logger.info(`✅ Budget updated: ${budgetId}`)
    return budget
  }

  static async getBudgetAlerts(userId: string, budgetId: string) {
    const budget = await Budget.findById(budgetId)
    if (!budget) throw new Error('Not found')

    const now = new Date()
    let startDate: Date

    if (budget.period === 'weekly') {
      startDate = new Date(now)
      startDate.setDate(now.getDate() - now.getDay())
    } else if (budget.period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
    } else {
      startDate = new Date(now.getFullYear(), 0, 1)
    }

    const expenses = await Expense.find({
      createdBy: userId,
      category: budget.category,
      date: { $gte: startDate },
      isDeleted: false,
    })

    let total = new Decimal(0)
    for (const exp of expenses) {
      const amount = exp.amount instanceof Decimal ? exp.amount : new Decimal(String(exp.amount))
      total = total.plus(amount)
    }

    const limit = budget.limit instanceof Decimal ? budget.limit : new Decimal(String(budget.limit))
    const percentage = (total.toNumber() / limit.toNumber()) * 100

    return {
      category: budget.category,
      limit: limit.toNumber(),
      spent: total.toNumber(),
      percentage,
      isExceeded: total.greaterThan(limit),
      alert: percentage >= budget.alertThreshold,
    }
  }

  static async checkBudgetAlerts(userId: string) {
    const budgets = await Budget.find({ userId, isActive: true })
    const alerts = []

    for (const budget of budgets) {
      const alert = await this.getBudgetAlerts(userId, budget._id.toString())
      if (alert.alert || alert.isExceeded) {
        alerts.push(alert)
      }
    }

    return alerts
  }
}
