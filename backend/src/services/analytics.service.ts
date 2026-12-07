import { Expense, Income, Budget, AnalyticsSnapshot } from '../models'
import { ExpenseService } from './expense.service'
import { IncomeService } from './income.service'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export class AnalyticsService {
  static async getDashboardOverview(userId: string) {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)

    const totalExpense = await ExpenseService.getTotalSpent(userId, startOfMonth, endOfMonth)
    const totalIncome = await IncomeService.getTotalIncome(userId, startOfMonth, endOfMonth)
    const savings = totalIncome - totalExpense

    const expenses = await Expense.find({
      createdBy: userId,
      date: { $gte: startOfMonth, $lte: endOfMonth },
      isDeleted: false,
    })

    const categoryBreakdown = await this.getCategoryBreakdown(expenses)

    return {
      totalExpense,
      totalIncome,
      savings,
      transactionCount: expenses.length,
      categoryCount: Object.keys(categoryBreakdown).length,
      averageTransaction: expenses.length > 0 ? totalExpense / expenses.length : 0,
      month: now.toLocaleString('default', { month: 'long', year: 'numeric' }),
    }
  }

  static async getSpendingBreakdown(userId: string, filters?: any) {
    const dateFilter = {
      ...(filters?.startDate && { $gte: filters.startDate }),
      ...(filters?.endDate && { $lte: filters.endDate }),
    }
    const expenses = await Expense.find({
      createdBy: userId,
      isDeleted: false,
      ...(Object.keys(dateFilter).length > 0 && { date: dateFilter }),
    })

    const breakdown = await this.getCategoryBreakdown(expenses)
    return breakdown
  }

  static async getCategoryAnalysis(userId: string, filters?: any) {
    const dateFilter = {
      ...(filters?.startDate && { $gte: filters.startDate }),
      ...(filters?.endDate && { $lte: filters.endDate }),
    }
    const expenses = await Expense.find({
      createdBy: userId,
      isDeleted: false,
      ...(Object.keys(dateFilter).length > 0 && { date: dateFilter }),
    }).sort({ date: -1 })

    const analysis: Record<string, any> = {}

    for (const exp of expenses) {
      if (!analysis[exp.category]) {
        analysis[exp.category] = {
          count: 0,
          total: 0,
          average: 0,
          latest: null,
          percentage: 0,
        }
      }

      const amount = exp.amount instanceof Decimal ? exp.amount.toNumber() : Number(exp.amount)
      analysis[exp.category].count++
      analysis[exp.category].total += amount
      analysis[exp.category].latest = exp.date
    }

    const grandTotal = Object.values(analysis).reduce((sum: number, cat: any) => sum + cat.total, 0)

    for (const cat in analysis) {
      analysis[cat].average = analysis[cat].total / analysis[cat].count
      analysis[cat].percentage = grandTotal > 0 ? (analysis[cat].total / grandTotal) * 100 : 0
    }

    return analysis
  }

  static async getWeekdayBreakdown(userId: string, startDate: Date, endDate: Date) {
    const expenses = await Expense.find({
      createdBy: userId,
      isDeleted: false,
      date: { $gte: startDate, $lte: endDate },
    }).select('amount date')
    const totals = Array.from({ length: 7 }, () => new Decimal(0))

    for (const expense of expenses) {
      const mondayFirstIndex = (expense.date.getDay() + 6) % 7
      const amount = expense.amount instanceof Decimal ? expense.amount : new Decimal(String(expense.amount))
      totals[mondayFirstIndex] = totals[mondayFirstIndex].plus(amount)
    }

    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    return labels.map((day, index) => ({
      day,
      spending: totals[index].toNumber(),
    }))
  }

  static async getMonthlyTrend(userId: string, months: number = 6) {
    const trends: any[] = []
    const now = new Date()

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1)

      const expenses = await Expense.find({
        createdBy: userId,
        date: { $gte: date, $lt: nextMonth },
        isDeleted: false,
      })

      const incomes = await Income.find({
        userId,
        date: { $gte: date, $lt: nextMonth },
      })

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

      trends.push({
        month: date.toLocaleDateString('default', { month: 'short', year: '2-digit' }),
        expense: totalExpense.toNumber(),
        income: totalIncome.toNumber(),
        savings: totalIncome.minus(totalExpense).toNumber(),
      })
    }

    return trends
  }

  static async getAIInsights(userId: string) {
    const now = new Date()
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const thisMonthExpense = await ExpenseService.getTotalSpent(userId, startOfMonth)
    const lastMonthExpense = await ExpenseService.getTotalSpent(userId, lastMonth, startOfMonth)

    const categoryBreakdown = await this.getSpendingBreakdown(userId)
    const topCategory = Object.entries(categoryBreakdown).sort(([, a], [, b]) => (b as any) - (a as any))[0]

    const insights = []

    // Insight 1: Spending trend
    if (thisMonthExpense > lastMonthExpense) {
      const increase = lastMonthExpense > 0
        ? (((thisMonthExpense - lastMonthExpense) / lastMonthExpense) * 100).toFixed(1)
        : 'new'
      insights.push({
        type: 'warning',
        title: '📈 Spending Increase',
        message: increase === 'new'
          ? 'You had no recorded spending last month, but have spending this month.'
          : `Your spending increased by ${increase}% compared to last month`,
        action: 'Review categories with unusual spending',
      })
    } else if (thisMonthExpense < lastMonthExpense) {
      const decrease = (((lastMonthExpense - thisMonthExpense) / lastMonthExpense) * 100).toFixed(1)
      insights.push({
        type: 'success',
        title: '📉 Spending Decreased',
        message: `Great! Your spending decreased by ${decrease}% compared to last month`,
        action: 'Keep up the good work!',
      })
    }

    // Insight 2: Top spending category
    if (topCategory) {
      insights.push({
        type: 'info',
        title: `💰 Top Spending: ${topCategory[0]}`,
        message: `You spent ₹${topCategory[1]} on ${topCategory[0]} this month`,
        action: 'Consider setting a budget for this category',
      })
    }

    // Insight 3: Daily average
    const expenses = await Expense.find({
      createdBy: userId,
      date: { $gte: startOfMonth },
      isDeleted: false,
    })
    if (expenses.length > 0) {
      const dailyAverage = (thisMonthExpense / new Date().getDate()).toFixed(0)
      insights.push({
        type: 'info',
        title: '📊 Daily Average',
        message: `Your daily spending average is ₹${dailyAverage}`,
        action: 'Monitor daily spending for better control',
      })
    }

    return insights
  }

  static async getBudgetStatus(userId: string) {
    const budgets = await Budget.find({ userId, isActive: true })
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const status = []

    for (const budget of budgets) {
      let startDate = startOfMonth
      if (budget.period === 'weekly') {
        startDate = new Date(now)
        startDate.setDate(now.getDate() - now.getDay())
        startDate.setHours(0, 0, 0, 0)
      } else if (budget.period === 'yearly') {
        startDate = new Date(now.getFullYear(), 0, 1)
      }
      const matchingExpenses = await Expense.find({
        createdBy: userId,
        category: budget.category,
        date: { $gte: startDate, $lte: now },
        isDeleted: false,
      }).select('amount')
      const spent = matchingExpenses.reduce((sum, expense) => {
        const amount = expense.amount instanceof Decimal ? expense.amount : new Decimal(String(expense.amount))
        return sum.plus(amount)
      }, new Decimal(0)).toNumber()
      const limit = budget.limit instanceof Decimal ? budget.limit.toNumber() : Number(budget.limit)
      const percentage = (spent / limit) * 100

      status.push({
        budgetId: budget._id.toString(),
        category: budget.category,
        period: budget.period,
        limit,
        alertThreshold: budget.alertThreshold,
        spent,
        remaining: limit - spent,
        percentage,
        isExceeded: spent > limit,
        alert: percentage >= budget.alertThreshold,
      })
    }

    return status
  }

  static async getSpendByWeekday(userId: string, months: number) {
    const endDate = new Date()
    const startDate = new Date(endDate.getFullYear(), endDate.getMonth() - months + 1, 1)
    return this.getWeekdayBreakdown(userId, startDate, endDate)
  }

  static async getSpendSummary(userId: string, filters?: any) {
    const startDate = filters?.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    const endDate = filters?.endDate || new Date()

    const totalExpense = await ExpenseService.getTotalSpent(userId, startDate, endDate)
    const totalIncome = await IncomeService.getTotalIncome(userId, startDate, endDate)
    const savings = totalIncome - totalExpense

    const expenses = await Expense.find({
      createdBy: userId,
      date: { $gte: startDate, $lte: endDate },
      isDeleted: false,
    })

    const categoryBreakdown = await this.getCategoryBreakdown(expenses)

    return {
      startDate,
      endDate,
      totalIncome,
      totalExpense,
      savings,
      savingsRate: totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(1) : '0',
      transactionCount: expenses.length,
      categoryBreakdown,
    }
  }

  private static async getCategoryBreakdown(expenses: any[]) {
    const breakdown: Record<string, number> = {}

    for (const exp of expenses) {
      const amount = exp.amount instanceof Decimal ? exp.amount.toNumber() : Number(exp.amount)
      breakdown[exp.category] = (breakdown[exp.category] || 0) + amount
    }

    return breakdown
  }
}
