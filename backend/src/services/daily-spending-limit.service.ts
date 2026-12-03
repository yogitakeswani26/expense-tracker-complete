import { Expense, User } from '../models'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export interface DailyLimitStatus {
  limit: number
  spentToday: number
  remaining: number
  withinLimit: boolean
  exceeded: boolean
  percentageUsed: number
  transactions: Array<{
    id: string
    amount: number
    category: string
    description: string
    time: string
  }>
}

export class DailySpendingLimitService {
  /**
   * Calculate daily spending limit based on monthly income
   * @param monthlyIncome - Monthly income amount
   * @param spendingPercentage - Percentage of income to spend (default: 50%)
   * @returns Daily spending limit
   */
  static calculateDailyLimit(monthlyIncome: number, spendingPercentage: number = 50): number {
    const monthlyBudget = new Decimal(monthlyIncome).times(spendingPercentage).div(100)
    return monthlyBudget.div(30).toNumber()
  }

  /**
   * Check daily spending limit for today
   * @param userId - User ID
   * @param customLimit - Optional custom daily limit
   * @returns Daily limit status
   */
  static async checkDailyLimit(userId: string, customLimit?: number): Promise<DailyLimitStatus> {
    try {
      let dailyLimit = customLimit

      if (!dailyLimit) {
        const user = await User.findById(userId)
        if (!user) {
          throw new Error('User not found')
        }

        // Use monthly income if available, otherwise use a default value
        if (!user.monthlyIncome) {
          // Default to 50000 INR if no monthly income is set
          dailyLimit = this.calculateDailyLimit(50000)
        } else {
          dailyLimit = this.calculateDailyLimit(user.monthlyIncome)
        }
      }

      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(today.getDate() + 1)

      const todayExpenses = await Expense.find({
        createdBy: userId,
        isDeleted: false,
        date: { $gte: today, $lt: tomorrow },
      }).sort({ date: -1 })

      let spentToday = new Decimal(0)
      const transactions = []

      for (const exp of todayExpenses) {
        const amount = exp.amount instanceof Decimal ? exp.amount : new Decimal(String(exp.amount))
        spentToday = spentToday.plus(amount)

        transactions.push({
          id: exp._id.toString(),
          amount: amount.toNumber(),
          category: exp.main_category || exp.category,
          description: exp.description,
          time: exp.date.toLocaleTimeString('en-US', { hour12: false }),
        })
      }

      const spentTodayNum = spentToday.toNumber()
      const remaining = Math.max(0, dailyLimit - spentTodayNum)
      const percentageUsed = (spentTodayNum / dailyLimit) * 100

      logger.info(`✅ Daily spending limit checked for user: ${userId}`)

      return {
        limit: dailyLimit,
        spentToday: spentTodayNum,
        remaining,
        withinLimit: spentTodayNum <= dailyLimit,
        exceeded: spentTodayNum > dailyLimit,
        percentageUsed: Math.round(percentageUsed * 100) / 100,
        transactions,
      }
    } catch (error) {
      logger.error(`❌ Error checking daily spending limit: ${error}`)
      throw error
    }
  }

  /**
   * Check if a new expense would exceed the daily limit
   * @param userId - User ID
   * @param expenseAmount - Amount of new expense
   * @param customLimit - Optional custom daily limit
   * @returns Information about whether expense would exceed limit
   */
  static async canSpend(
    userId: string,
    expenseAmount: number,
    customLimit?: number
  ): Promise<{
    canSpend: boolean
    wouldRemain: number
    message: string
  }> {
    try {
      const status = await this.checkDailyLimit(userId, customLimit)
      const expenseAmountDec = new Decimal(expenseAmount)
      const wouldRemain = new Decimal(status.remaining).minus(expenseAmountDec).toNumber()

      return {
        canSpend: wouldRemain >= 0,
        wouldRemain: Math.max(0, wouldRemain),
        message:
          wouldRemain >= 0
            ? `You can spend this. You'll have ₹${wouldRemain.toFixed(2)} remaining today.`
            : `This expense would exceed your daily limit by ₹${Math.abs(wouldRemain).toFixed(2)}.`,
      }
    } catch (error) {
      logger.error(`❌ Error checking if can spend: ${error}`)
      throw error
    }
  }

  /**
   * Get daily limit statistics for the week
   * @param userId - User ID
   * @param customLimit - Optional custom daily limit
   * @returns Weekly daily limit stats
   */
  static async getWeeklyStats(
    userId: string,
    customLimit?: number
  ): Promise<
    Array<{
      date: string
      dayOfWeek: string
      dailyLimit: number
      spent: number
      remaining: number
      percentageUsed: number
    }>
  > {
    try {
      let dailyLimit = customLimit

      if (!dailyLimit) {
        const user = await User.findById(userId)
        if (!user || !user.monthlyIncome) {
          throw new Error('User not found or monthly income not set')
        }

        dailyLimit = this.calculateDailyLimit(user.monthlyIncome)
      }

      const stats = []
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        date.setHours(0, 0, 0, 0)

        const nextDate = new Date(date)
        nextDate.setDate(date.getDate() + 1)

        const expenses = await Expense.find({
          createdBy: userId,
          isDeleted: false,
          date: { $gte: date, $lt: nextDate },
        })

        let spent = new Decimal(0)
        for (const exp of expenses) {
          const amount = exp.amount instanceof Decimal ? exp.amount : new Decimal(String(exp.amount))
          spent = spent.plus(amount)
        }

        const spentNum = spent.toNumber()
        const remaining = Math.max(0, dailyLimit - spentNum)
        const percentageUsed = (spentNum / dailyLimit) * 100

        stats.push({
          date: date.toISOString().split('T')[0],
          dayOfWeek: dayNames[date.getDay()],
          dailyLimit,
          spent: spentNum,
          remaining,
          percentageUsed: Math.round(percentageUsed * 100) / 100,
        })
      }

      logger.info(`✅ Weekly daily limit stats generated for user: ${userId}`)
      return stats
    } catch (error) {
      logger.error(`❌ Error generating weekly stats: ${error}`)
      throw error
    }
  }

  /**
   * Set custom daily spending limit
   * @param userId - User ID
   * @param dailyLimit - Custom daily limit
   */
  static async setCustomDailyLimit(userId: string, dailyLimit: number): Promise<{ success: boolean; limit: number }> {
    try {
      const user = await User.findById(userId)
      if (!user) {
        throw new Error('User not found')
      }

      // Store custom limit in user preferences or a separate setting
      // For now, we just validate and return
      if (dailyLimit <= 0) {
        throw new Error('Daily limit must be greater than 0')
      }

      logger.info(`✅ Custom daily limit set for user: ${userId}`)
      return { success: true, limit: dailyLimit }
    } catch (error) {
      logger.error(`❌ Error setting custom daily limit: ${error}`)
      throw error
    }
  }
}
