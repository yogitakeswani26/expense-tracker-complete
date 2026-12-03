import { Budget, Expense, Notification } from '../models'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export interface BudgetAlert {
  budgetId: string
  category: string
  limit: number
  spent: number
  remaining: number
  percentage: number
  status: 'ok' | 'warning' | 'exceeded'
  thresholdBreached: boolean
}

export class BudgetWarningService {
  /**
   * Check budget status for a user
   * @param userId - User ID
   * @returns Array of budget alerts
   */
  static async checkBudgetStatus(userId: string): Promise<BudgetAlert[]> {
    try {
      const budgets = await Budget.find({ userId, isActive: true })
      const alerts: BudgetAlert[] = []

      for (const budget of budgets) {
        const alert = await this.getBudgetAlert(userId, budget._id.toString())
        alerts.push(alert)
      }

      logger.info(`✅ Budget status checked for user: ${userId}`)
      return alerts
    } catch (error) {
      logger.error(`❌ Error checking budget status: ${error}`)
      throw error
    }
  }

  /**
   * Get detailed budget alert for a specific budget
   * @param userId - User ID
   * @param budgetId - Budget ID
   * @returns Budget alert details
   */
  static async getBudgetAlert(userId: string, budgetId: string): Promise<BudgetAlert> {
    try {
      const budget = await Budget.findById(budgetId)
      if (!budget || budget.userId?.toString() !== userId) {
        throw new Error('Budget not found')
      }

      const spent = await this.getSpentAmount(userId, budget.category, budget.period)
      const limit = budget.limit instanceof Decimal ? budget.limit.toNumber() : Number(budget.limit)
      const percentage = (spent / limit) * 100
      const remaining = Math.max(0, limit - spent)

      let status: 'ok' | 'warning' | 'exceeded' = 'ok'
      let thresholdBreached = false

      if (spent > limit) {
        status = 'exceeded'
        thresholdBreached = true
      } else if (percentage >= budget.alertThreshold) {
        status = 'warning'
        thresholdBreached = true
      }

      return {
        budgetId: budget._id.toString(),
        category: budget.category,
        limit,
        spent,
        remaining,
        percentage: Math.round(percentage * 100) / 100,
        status,
        thresholdBreached,
      }
    } catch (error) {
      logger.error(`❌ Error getting budget alert: ${error}`)
      throw error
    }
  }

  /**
   * Get spent amount for a category in current period
   * @param userId - User ID
   * @param category - Expense category
   * @param period - Budget period (weekly, monthly, yearly)
   * @returns Total spent amount
   */
  private static async getSpentAmount(
    userId: string,
    category: string,
    period: 'weekly' | 'monthly' | 'yearly'
  ): Promise<number> {
    const now = new Date()
    let startDate: Date

    if (period === 'weekly') {
      startDate = new Date(now)
      startDate.setDate(now.getDate() - now.getDay())
    } else if (period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
    } else {
      startDate = new Date(now.getFullYear(), 0, 1)
    }

    const expenses = await Expense.find({
      createdBy: userId,
      $or: [{ category }, { main_category: category }],
      date: { $gte: startDate },
      isDeleted: false,
    })

    let total = new Decimal(0)
    for (const exp of expenses) {
      const amount = exp.amount instanceof Decimal ? exp.amount : new Decimal(String(exp.amount))
      total = total.plus(amount)
    }

    return total.toNumber()
  }

  /**
   * Get warning level alerts (80% threshold)
   * @param userId - User ID
   * @returns Array of warning level alerts
   */
  static async getWarningAlerts(userId: string): Promise<BudgetAlert[]> {
    try {
      const allAlerts = await this.checkBudgetStatus(userId)
      return allAlerts.filter((alert) => alert.status === 'warning')
    } catch (error) {
      logger.error(`❌ Error getting warning alerts: ${error}`)
      throw error
    }
  }

  /**
   * Get exceeded budget alerts (100% threshold)
   * @param userId - User ID
   * @returns Array of exceeded budget alerts
   */
  static async getExceededAlerts(userId: string): Promise<BudgetAlert[]> {
    try {
      const allAlerts = await this.checkBudgetStatus(userId)
      return allAlerts.filter((alert) => alert.status === 'exceeded')
    } catch (error) {
      logger.error(`❌ Error getting exceeded alerts: ${error}`)
      throw error
    }
  }

  /**
   * Create notification for budget alerts
   * @param userId - User ID
   * @param familyId - Family ID
   * @param alert - Budget alert
   */
  static async createNotificationForAlert(userId: string, familyId: string, alert: BudgetAlert): Promise<void> {
    try {
      const isExceeded = alert.status === 'exceeded'
      const notification = new Notification({
        userId,
        familyId,
        type: 'budget_alert',
        title: isExceeded ? 'Budget Exceeded!' : 'Budget Warning',
        message: isExceeded
          ? `Your budget for ${alert.category} has been exceeded. You've spent ₹${alert.spent.toFixed(2)} out of ₹${alert.limit.toFixed(2)}`
          : `You've reached ${alert.percentage}% of your ${alert.category} budget. Only ₹${alert.remaining.toFixed(2)} remaining.`,
        data: {
          budgetId: alert.budgetId,
          category: alert.category,
          percentage: alert.percentage,
          spent: alert.spent,
          limit: alert.limit,
        },
      })

      await notification.save()
      logger.info(`✅ Budget alert notification created for user: ${userId}`)
    } catch (error) {
      logger.error(`❌ Error creating budget notification: ${error}`)
      throw error
    }
  }
}
