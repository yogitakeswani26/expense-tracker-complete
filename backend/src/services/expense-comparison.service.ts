import { Expense, Income } from '../models'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export interface MonthComparison {
  byCategory: {
    month1: Record<string, number>
    month2: Record<string, number>
    comparison: Record<string, { month1: number; month2: number; change: number; changePercent: number }>
  }
  comparison: {
    totalExpense1: number
    totalExpense2: number
    expenseChange: number
    expenseChangePercent: number
    totalIncome1: number
    totalIncome2: number
    incomeChange: number
    incomeChangePercent: number
  }
  trend: {
    trendDirection: 'increasing' | 'decreasing' | 'stable'
    topIncreasingCategory: string
    topDecreasingCategory: string
  }
}

export class ExpenseComparisonService {
  /**
   * Compare expenses between two months
   * @param userId - User ID
   * @param month1 - First month (YYYY-MM)
   * @param month2 - Second month (YYYY-MM)
   * @returns Detailed comparison between months
   */
  static async compareMonths(userId: string, month1: string, month2: string): Promise<MonthComparison> {
    try {
      const [expenses1, income1, expenses2, income2] = await Promise.all([
        this.getMonthExpenses(userId, month1),
        this.getMonthIncome(userId, month1),
        this.getMonthExpenses(userId, month2),
        this.getMonthIncome(userId, month2),
      ])

      const categoryData1 = this.categorizeExpenses(expenses1)
      const categoryData2 = this.categorizeExpenses(expenses2)

      const totalExpense1 = this.calculateTotal(expenses1)
      const totalExpense2 = this.calculateTotal(expenses2)
      const totalIncome1 = this.calculateTotal(income1)
      const totalIncome2 = this.calculateTotal(income2)

      const expenseChange = totalExpense2 - totalExpense1
      const expenseChangePercent = totalExpense1 === 0 ? 0 : (expenseChange / totalExpense1) * 100

      const incomeChange = totalIncome2 - totalIncome1
      const incomeChangePercent = totalIncome1 === 0 ? 0 : (incomeChange / totalIncome1) * 100

      const categoryComparison = this.compareCategoryExpenses(categoryData1, categoryData2)
      const trend = this.analyzeTrend(categoryComparison, expenseChange)

      logger.info(`✅ Monthly comparison generated for user: ${userId}`)

      return {
        byCategory: {
          month1: categoryData1,
          month2: categoryData2,
          comparison: categoryComparison,
        },
        comparison: {
          totalExpense1,
          totalExpense2,
          expenseChange,
          expenseChangePercent: Math.round(expenseChangePercent * 100) / 100,
          totalIncome1,
          totalIncome2,
          incomeChange,
          incomeChangePercent: Math.round(incomeChangePercent * 100) / 100,
        },
        trend,
      }
    } catch (error) {
      logger.error(`❌ Error comparing months: ${error}`)
      throw error
    }
  }

  /**
   * Get expenses for a specific month
   */
  private static async getMonthExpenses(userId: string, month: string): Promise<any[]> {
    const [year, monthNum] = month.split('-').map(Number)
    const startDate = new Date(year, monthNum - 1, 1)
    const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999)

    return Expense.find({
      createdBy: userId,
      isDeleted: false,
      date: { $gte: startDate, $lte: endDate },
    })
  }

  /**
   * Get income for a specific month
   */
  private static async getMonthIncome(userId: string, month: string): Promise<any[]> {
    const [year, monthNum] = month.split('-').map(Number)
    const startDate = new Date(year, monthNum - 1, 1)
    const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999)

    return Income.find({
      userId,
      date: { $gte: startDate, $lte: endDate },
    })
  }

  /**
   * Categorize expenses by category
   */
  private static categorizeExpenses(expenses: any[]): Record<string, number> {
    const categoryMap: Record<string, number> = {}

    for (const exp of expenses) {
      const amount = exp.amount instanceof Decimal ? exp.amount.toNumber() : Number(exp.amount)
      const category = exp.main_category || exp.category

      categoryMap[category] = (categoryMap[category] || 0) + amount
    }

    return categoryMap
  }

  /**
   * Calculate total from items
   */
  private static calculateTotal(items: any[]): number {
    let total = new Decimal(0)

    for (const item of items) {
      const amount = item.amount instanceof Decimal ? item.amount : new Decimal(String(item.amount))
      total = total.plus(amount)
    }

    return total.toNumber()
  }

  /**
   * Compare category expenses between two months
   */
  private static compareCategoryExpenses(
    month1: Record<string, number>,
    month2: Record<string, number>
  ): Record<string, { month1: number; month2: number; change: number; changePercent: number }> {
    const allCategories = new Set([...Object.keys(month1), ...Object.keys(month2)])
    const comparison: Record<string, { month1: number; month2: number; change: number; changePercent: number }> = {}

    for (const category of allCategories) {
      const m1Amount = month1[category] || 0
      const m2Amount = month2[category] || 0
      const change = m2Amount - m1Amount
      const changePercent = m1Amount === 0 ? (m2Amount > 0 ? 100 : 0) : (change / m1Amount) * 100

      comparison[category] = {
        month1: m1Amount,
        month2: m2Amount,
        change,
        changePercent: Math.round(changePercent * 100) / 100,
      }
    }

    return comparison
  }

  /**
   * Analyze spending trend
   */
  private static analyzeTrend(
    categoryComparison: Record<string, { month1: number; month2: number; change: number; changePercent: number }>,
    totalExpenseChange: number
  ): {
    trendDirection: 'increasing' | 'decreasing' | 'stable'
    topIncreasingCategory: string
    topDecreasingCategory: string
  } {
    let topIncreasingCategory = ''
    let topIncreasingAmount = 0
    let topDecreasingCategory = ''
    let topDecreasingAmount = 0

    for (const [category, data] of Object.entries(categoryComparison)) {
      if (data.change > topIncreasingAmount) {
        topIncreasingAmount = data.change
        topIncreasingCategory = category
      }

      if (data.change < topDecreasingAmount) {
        topDecreasingAmount = data.change
        topDecreasingCategory = category
      }
    }

    let trendDirection: 'increasing' | 'decreasing' | 'stable' = 'stable'
    if (totalExpenseChange > 0) {
      trendDirection = 'increasing'
    } else if (totalExpenseChange < 0) {
      trendDirection = 'decreasing'
    }

    return {
      trendDirection,
      topIncreasingCategory,
      topDecreasingCategory,
    }
  }

  /**
   * Get year-to-date comparison
   */
  static async getYearComparison(userId: string, year: number): Promise<
    Array<{
      month: string
      monthNumber: number
      totalExpense: number
      totalIncome: number
      savings: number
    }>
  > {
    try {
      const monthlyData = []

      for (let month = 1; month <= 12; month++) {
        const monthString = `${year}-${String(month).padStart(2, '0')}`

        const [expenses, incomes] = await Promise.all([
          this.getMonthExpenses(userId, monthString),
          this.getMonthIncome(userId, monthString),
        ])

        const totalExpense = this.calculateTotal(expenses)
        const totalIncome = this.calculateTotal(incomes)

        monthlyData.push({
          month: monthString,
          monthNumber: month,
          totalExpense,
          totalIncome,
          savings: totalIncome - totalExpense,
        })
      }

      logger.info(`✅ Year comparison generated for user: ${userId}`)
      return monthlyData
    } catch (error) {
      logger.error(`❌ Error generating year comparison: ${error}`)
      throw error
    }
  }
}
