import { Expense, Subscription } from '../models'
import logger from '../utils/logger'
import Decimal from 'decimal.js'
import { SubscriptionService } from './subscription.service'

export class MoneyLeakService {
  /**
   * Convert daily amount to monthly amount
   * @param dailyAmount - Daily spending amount
   * @returns Monthly amount (dailyAmount * 30)
   */
  static calculateDailyToMonthly(dailyAmount: number): number {
    return new Decimal(dailyAmount).times(30).toNumber()
  }

  /**
   * Analyze small expenses that add up to significant monthly spending
   * @param userId - User ID
   * @param threshold - Amount threshold to consider as "small" (default: 500)
   * @returns List of small expenses with monthly impact
   */
  static async analyzeSmallExpenses(
    userId: string,
    threshold: number = 500
  ): Promise<
    Array<{
      category: string
      count: number
      totalAmount: number
      averageAmount: number
      monthlyImpact: number
    }>
  > {
    try {
      // Get expenses from last 30 days
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const smallExpenses = await Expense.find({
        createdBy: userId,
        isDeleted: false,
        date: { $gte: thirtyDaysAgo },
        amount: { $lte: threshold },
      })

      const leaksByCategory: Record<
        string,
        {
          category: string
          count: number
          totalAmount: number
          amounts: number[]
        }
      > = {}

      for (const expense of smallExpenses) {
        const amount = expense.amount instanceof Decimal ? expense.amount.toNumber() : Number(expense.amount)
        const category = expense.main_category || expense.category

        if (!leaksByCategory[category]) {
          leaksByCategory[category] = { category, count: 0, totalAmount: 0, amounts: [] }
        }

        leaksByCategory[category].count++
        leaksByCategory[category].totalAmount += amount
        leaksByCategory[category].amounts.push(amount)
      }

      const result = Object.values(leaksByCategory)
        .map((leak) => ({
          category: leak.category,
          count: leak.count,
          totalAmount: leak.totalAmount,
          averageAmount: leak.count > 0 ? leak.totalAmount / leak.count : 0,
          monthlyImpact: this.calculateDailyToMonthly(leak.totalAmount / 30),
        }))
        .sort((a, b) => b.monthlyImpact - a.monthlyImpact)

      logger.info(`✅ Small expenses analyzed for user: ${userId}`)
      return result
    } catch (error) {
      logger.error(`❌ Error analyzing small expenses: ${error}`)
      throw error
    }
  }

  /**
   * Get top money leak categories
   * @param userId - User ID
   * @param threshold - Amount threshold
   * @param limit - Number of top categories to return
   */
  static async getTopMoneyLeaks(
    userId: string,
    threshold: number = 500,
    limit: number = 5
  ): Promise<
    Array<{
      category: string
      count: number
      totalAmount: number
      monthlyImpact: number
    }>
  > {
    const leaks = await this.analyzeSmallExpenses(userId, threshold)
    return leaks.slice(0, limit)
  }

  static async getActiveSubscriptionCommitments(userId: string) {
    const subscriptions = await Subscription.find({ userId, isActive: true }).sort({ nextBillingDate: 1 })

    return subscriptions.map((subscription) => {
      const amount = new Decimal(String(subscription.amount))
      return {
        id: subscription._id.toString(),
        name: subscription.name,
        category: subscription.category,
        amount: amount.toNumber(),
        frequency: subscription.frequency,
        nextBillingDate: subscription.nextBillingDate,
        monthlyAmount: SubscriptionService.getMonthlyEquivalent(amount, subscription.frequency).toNumber(),
      }
    })
  }
}
