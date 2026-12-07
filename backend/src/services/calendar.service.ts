import { Expense } from '../models'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export interface DayExpense {
  date: string
  dayOfMonth: number
  dayOfWeek: string
  totalExpense: number
  transactionCount: number
  transactions: Array<{
    id: string
    amount: number
    category: string
    description: string
  }>
  hasExpenses: boolean
}

export interface MonthCalendar {
  month: number
  year: number
  monthName: string
  totalExpense: number
  averageDaily: number
  highestDay: {
    date: string
    amount: number
  }
  lowestDay: {
    date: string
    amount: number
  }
  days: DayExpense[]
}

export class CalendarService {
  /**
   * Get month expenses with day-wise breakdown
   * @param userId - User ID
   * @param month - Month number (1-12)
   * @param year - Year
   * @returns Calendar view of expenses
   */
  static async getMonthExpenses(userId: string, month: number, year: number): Promise<MonthCalendar> {
    try {
      // Validate month and year
      if (month < 1 || month > 12) {
        throw new Error('Invalid month')
      }

      const startDate = new Date(year, month - 1, 1)
      const endDate = new Date(year, month, 0, 23, 59, 59, 999)

      const expenses = await Expense.find({
        createdBy: userId,
        isDeleted: false,
        date: { $gte: startDate, $lte: endDate },
      }).sort({ date: 1 })

      const daysInMonth = endDate.getDate()
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      const monthNames = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ]

      const dayMap: Record<number, any[]> = {}

      for (const exp of expenses) {
        const day = exp.date.getDate()
        if (!dayMap[day]) dayMap[day] = []
        dayMap[day].push(exp)
      }

      const days: DayExpense[] = []
      let totalMonthExpense = new Decimal(0)
      let highestAmount = new Decimal(0)
      let lowestAmount = new Decimal(Number.MAX_SAFE_INTEGER)
      let highestDay = ''
      let lowestDay = ''

      for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(year, month - 1, day)
        const dateString = currentDate.toISOString().split('T')[0]
        const dayOfWeek = dayNames[currentDate.getDay()]

        const dayExpenses = dayMap[day] || []
        let dayTotal = new Decimal(0)

        const transactions = dayExpenses.map((exp) => {
          const amount = exp.amount instanceof Decimal ? exp.amount.toNumber() : Number(exp.amount)
          dayTotal = dayTotal.plus(amount)
          return {
            id: exp._id.toString(),
            amount,
            category: exp.main_category || exp.category,
            description: exp.description,
          }
        })

        const dayTotalNum = dayTotal.toNumber()
        totalMonthExpense = totalMonthExpense.plus(dayTotal)

        if (dayTotalNum > 0) {
          if (dayTotalNum > highestAmount.toNumber()) {
            highestAmount = dayTotal
            highestDay = dateString
          }

          if (dayTotalNum < lowestAmount.toNumber()) {
            lowestAmount = dayTotal
            lowestDay = dateString
          }
        }

        days.push({
          date: dateString,
          dayOfMonth: day,
          dayOfWeek,
          totalExpense: dayTotalNum,
          transactionCount: dayExpenses.length,
          transactions,
          hasExpenses: dayExpenses.length > 0,
        })
      }

      const totalMonthExpenseNum = totalMonthExpense.toNumber()
      const averageDaily = daysInMonth > 0 ? totalMonthExpenseNum / daysInMonth : 0

      logger.info(`✅ Month expenses retrieved for user: ${userId}`)

      return {
        month,
        year,
        monthName: monthNames[month - 1],
        totalExpense: totalMonthExpenseNum,
        averageDaily: Math.round(averageDaily * 100) / 100,
        highestDay: {
          date: highestDay,
          amount: highestAmount.toNumber(),
        },
        lowestDay: {
          date: lowestDay,
          amount: lowestAmount.toNumber(),
        },
        days,
      }
    } catch (error) {
      logger.error(`❌ Error getting month expenses: ${error}`)
      throw error
    }
  }

  /**
   * Get current month expenses
   * @param userId - User ID
   */
  static async getCurrentMonthExpenses(userId: string): Promise<MonthCalendar> {
    const today = new Date()
    return this.getMonthExpenses(userId, today.getMonth() + 1, today.getFullYear())
  }

  /**
   * Get previous month expenses
   * @param userId - User ID
   */
  static async getPreviousMonthExpenses(userId: string): Promise<MonthCalendar> {
    const today = new Date()
    let month = today.getMonth()
    let year = today.getFullYear()

    month--
    if (month < 1) {
      month = 12
      year--
    }

    return this.getMonthExpenses(userId, month, year)
  }

  /**
   * Get year view (all months in a year)
   * @param userId - User ID
   * @param year - Year
   */
  static async getYearExpenses(
    userId: string,
    year: number
  ): Promise<
    Array<{
      month: number
      monthName: string
      totalExpense: number
      averageDaily: number
    }>
  > {
    try {
      const monthNames = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ]

      const yearData = []

      for (let month = 1; month <= 12; month++) {
        const monthExpenses = await this.getMonthExpenses(userId, month, year)
        yearData.push({
          month,
          monthName: monthNames[month - 1],
          totalExpense: monthExpenses.totalExpense,
          averageDaily: monthExpenses.averageDaily,
        })
      }

      logger.info(`✅ Year expenses retrieved for user: ${userId}`)
      return yearData
    } catch (error) {
      logger.error(`❌ Error getting year expenses: ${error}`)
      throw error
    }
  }

  /**
   * Get expenses for a specific date range
   * @param userId - User ID
   * @param startDate - Start date
   * @param endDate - End date
   */
  static async getDateRangeExpenses(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<
    Array<{
      date: string
      dayOfWeek: string
      totalExpense: number
      transactionCount: number
      transactions: Array<{
        id: string
        amount: number
        category: string
        description: string
      }>
    }>
  > {
    try {
      const expenses = await Expense.find({
        createdBy: userId,
        isDeleted: false,
        date: { $gte: startDate, $lte: endDate },
      }).sort({ date: 1 })

      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      const dayMap: Record<string, any[]> = {}

      for (const exp of expenses) {
        const dateString = exp.date.toISOString().split('T')[0]
        if (!dayMap[dateString]) dayMap[dateString] = []
        dayMap[dateString].push(exp)
      }

      const result = []
      const currentDate = new Date(startDate)

      while (currentDate <= endDate) {
        const dateString = currentDate.toISOString().split('T')[0]
        const dayOfWeek = dayNames[currentDate.getDay()]

        const dayExpenses = dayMap[dateString] || []
        let dayTotal = new Decimal(0)

        const transactions = dayExpenses.map((exp) => {
          const amount = exp.amount instanceof Decimal ? exp.amount.toNumber() : Number(exp.amount)
          dayTotal = dayTotal.plus(amount)
          return {
            id: exp._id.toString(),
            amount,
            category: exp.main_category || exp.category,
            description: exp.description,
          }
        })

        result.push({
          date: dateString,
          dayOfWeek,
          totalExpense: dayTotal.toNumber(),
          transactionCount: dayExpenses.length,
          transactions,
        })

        currentDate.setDate(currentDate.getDate() + 1)
      }

      logger.info(`✅ Date range expenses retrieved for user: ${userId}`)
      return result
    } catch (error) {
      logger.error(`❌ Error getting date range expenses: ${error}`)
      throw error
    }
  }

  /**
   * Get heatmap data for calendar (intensity of spending)
   * @param userId - User ID
   * @param month - Month number
   * @param year - Year
   */
  static async getHeatmapData(
    userId: string,
    month: number,
    year: number
  ): Promise<
    Array<{
      date: string
      dayOfMonth: number
      intensity: number // 0-1 scale
      amount: number
    }>
  > {
    try {
      const monthExpenses = await this.getMonthExpenses(userId, month, year)

      const maxAmount = Math.max(...monthExpenses.days.map((d) => d.totalExpense))
      const minAmount = Math.min(...monthExpenses.days.map((d) => d.totalExpense))
      const amountRange = maxAmount - minAmount

      return monthExpenses.days.map((day) => ({
        date: day.date,
        dayOfMonth: day.dayOfMonth,
        intensity:
          maxAmount === 0
            ? 0
            : amountRange === 0
              ? 1
              : (day.totalExpense - minAmount) / amountRange,
        amount: day.totalExpense,
      }))
    } catch (error) {
      logger.error(`❌ Error getting heatmap data: ${error}`)
      throw error
    }
  }
}
