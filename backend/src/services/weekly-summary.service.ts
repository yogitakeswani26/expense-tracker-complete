import { Expense, Income } from '../models'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export interface DayWiseSummary {
  date: string
  dayOfWeek: string
  expenses: number
  income: number
  balance: number
}

export interface WeeklySummary {
  weekNumber: number
  startDate: Date
  endDate: Date
  totalIncome: number
  totalExpense: number
  totalSavings: number
  savingsRate: number
  daywise: DayWiseSummary[]
  topCategories: Array<{
    category: string
    amount: number
    percentage: number
  }>
}

export class WeeklySummaryService {
  /**
   * Get weekly summary for a user
   * @param userId - User ID
   * @param weekNumber - Week number (0 = current week, -1 = last week, etc.)
   * @returns Weekly summary with daywise breakdown
   */
  static async getWeeklySummary(userId: string, weekNumber: number = 0): Promise<WeeklySummary> {
    try {
      const { startDate, endDate } = this.getWeekDateRange(weekNumber)

      const [expenses, incomes] = await Promise.all([
        Expense.find({
          createdBy: userId,
          isDeleted: false,
          date: { $gte: startDate, $lte: endDate },
        }),
        Income.find({
          userId,
          date: { $gte: startDate, $lte: endDate },
        }),
      ])

      const daywise = this.buildDayWiseSummary(startDate, endDate, expenses, incomes)

      let totalExpense = new Decimal(0)
      let totalIncome = new Decimal(0)

      for (const exp of expenses) {
        const amount = exp.amount instanceof Decimal ? exp.amount : new Decimal(String(exp.amount))
        totalExpense = totalExpense.plus(amount)
      }

      for (const inc of incomes) {
        const amount = inc.amount instanceof Decimal ? inc.amount : new Decimal(String(inc.amount))
        totalIncome = totalIncome.plus(amount)
      }

      const totalSavings = totalIncome.minus(totalExpense)
      const savingsRate = totalIncome.isZero()
        ? 0
        : totalSavings.div(totalIncome).times(100).toNumber()

      const topCategories = this.getTopCategories(expenses)

      logger.info(`✅ Weekly summary generated for user: ${userId}`)

      return {
        weekNumber,
        startDate,
        endDate,
        totalIncome: totalIncome.toNumber(),
        totalExpense: totalExpense.toNumber(),
        totalSavings: totalSavings.toNumber(),
        savingsRate: Math.round(savingsRate * 100) / 100,
        daywise,
        topCategories,
      }
    } catch (error) {
      logger.error(`❌ Error generating weekly summary: ${error}`)
      throw error
    }
  }

  /**
   * Get date range for a specific week
   * @param weekNumber - Week number offset (0 = current, -1 = previous)
   * @returns Start and end dates for the week
   */
  private static getWeekDateRange(weekNumber: number): { startDate: Date; endDate: Date } {
    const today = new Date()
    const currentWeekStart = new Date(today)
    currentWeekStart.setDate(today.getDate() - today.getDay())
    currentWeekStart.setHours(0, 0, 0, 0)

    const startDate = new Date(currentWeekStart)
    startDate.setDate(currentWeekStart.getDate() + weekNumber * 7)

    const endDate = new Date(startDate)
    endDate.setDate(startDate.getDate() + 6)
    endDate.setHours(23, 59, 59, 999)

    return { startDate, endDate }
  }

  /**
   * Build daywise summary
   */
  private static buildDayWiseSummary(
    startDate: Date,
    endDate: Date,
    expenses: any[],
    incomes: any[]
  ): DayWiseSummary[] {
    const daywise: DayWiseSummary[] = []
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startDate)
      currentDate.setDate(startDate.getDate() + i)

      const dayString = currentDate.toISOString().split('T')[0]
      const dayOfWeek = dayNames[currentDate.getDay()]

      const dayExpenses = expenses.filter(
        (e) => e.date.toISOString().split('T')[0] === dayString
      )
      const dayIncomes = incomes.filter(
        (i) => i.date.toISOString().split('T')[0] === dayString
      )

      let dayExpenseTotal = new Decimal(0)
      let dayIncomeTotal = new Decimal(0)

      for (const exp of dayExpenses) {
        const amount = exp.amount instanceof Decimal ? exp.amount : new Decimal(String(exp.amount))
        dayExpenseTotal = dayExpenseTotal.plus(amount)
      }

      for (const inc of dayIncomes) {
        const amount = inc.amount instanceof Decimal ? inc.amount : new Decimal(String(inc.amount))
        dayIncomeTotal = dayIncomeTotal.plus(amount)
      }

      daywise.push({
        date: dayString,
        dayOfWeek,
        expenses: dayExpenseTotal.toNumber(),
        income: dayIncomeTotal.toNumber(),
        balance: dayIncomeTotal.minus(dayExpenseTotal).toNumber(),
      })
    }

    return daywise
  }

  /**
   * Get top spending categories for the week
   */
  private static getTopCategories(
    expenses: any[]
  ): Array<{
    category: string
    amount: number
    percentage: number
  }> {
    const categoryMap: Record<string, number> = {}

    let totalExpense = new Decimal(0)

    for (const exp of expenses) {
      const amount = exp.amount instanceof Decimal ? exp.amount.toNumber() : Number(exp.amount)
      const category = exp.main_category || exp.category
      categoryMap[category] = (categoryMap[category] || 0) + amount
      totalExpense = totalExpense.plus(amount)
    }

    return Object.entries(categoryMap)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: Math.round((amount / totalExpense.toNumber()) * 100 * 100) / 100,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)
  }

  /**
   * Compare current week with previous week
   */
  static async compareWeeks(userId: string): Promise<{
    currentWeek: WeeklySummary
    previousWeek: WeeklySummary
    comparison: {
      expenseChange: number
      incomeChange: number
      savingsChange: number
    }
  }> {
    try {
      const currentWeek = await this.getWeeklySummary(userId, 0)
      const previousWeek = await this.getWeeklySummary(userId, -1)

      return {
        currentWeek,
        previousWeek,
        comparison: {
          expenseChange: currentWeek.totalExpense - previousWeek.totalExpense,
          incomeChange: currentWeek.totalIncome - previousWeek.totalIncome,
          savingsChange: currentWeek.totalSavings - previousWeek.totalSavings,
        },
      }
    } catch (error) {
      logger.error(`❌ Error comparing weeks: ${error}`)
      throw error
    }
  }
}
