import { Expense, Income, Budget } from '../models'
import { MoneyLeakService } from './money-leak.service'
import { BudgetWarningService } from './budget-warning.service'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export interface SpendingInsight {
  type: 'money_leak' | 'high_spending' | 'budget_breach' | 'unusual_expense' | 'savings_opportunity' | 'trend'
  severity: 'low' | 'medium' | 'high'
  title: string
  message: string
  actionable: boolean
  suggestedAction?: string
  data: Record<string, any>
}

export class SpendingInsightService {
  /**
   * Generate insights for a user
   * @param userId - User ID
   * @returns Array of spending insights
   */
  static async generateInsights(userId: string): Promise<SpendingInsight[]> {
    try {
      const insights: SpendingInsight[] = []

      // Rule 1: Money Leak Detection
      const moneyLeakInsights = await this.checkMoneyLeak(userId)
      insights.push(...moneyLeakInsights)

      // Rule 2: High Spending in Category
      const highSpendingInsights = await this.checkHighSpending(userId)
      insights.push(...highSpendingInsights)

      // Rule 3: Budget Breach
      const budgetBreachInsights = await this.checkBudgetBreach(userId)
      insights.push(...budgetBreachInsights)

      // Rule 4: Unusual Expense
      const unusualExpenseInsights = await this.checkUnusualExpense(userId)
      insights.push(...unusualExpenseInsights)

      // Rule 5: Savings Opportunity
      const savingsOpportunityInsights = await this.checkSavingsOpportunity(userId)
      insights.push(...savingsOpportunityInsights)

      // Rule 6: Spending Trend
      const trendInsights = await this.checkSpendingTrend(userId)
      insights.push(...trendInsights)

      // Sort by severity
      const severityOrder = { high: 0, medium: 1, low: 2 }
      insights.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])

      logger.info(`✅ ${insights.length} insights generated for user: ${userId}`)
      return insights
    } catch (error) {
      logger.error(`❌ Error generating insights: ${error}`)
      throw error
    }
  }

  /**
   * Check for money leaks (small expenses adding up)
   */
  private static async checkMoneyLeak(userId: string): Promise<SpendingInsight[]> {
    try {
      const leaks = await MoneyLeakService.getTopMoneyLeaks(userId, 500, 3)

      return leaks
        .filter((leak) => leak.monthlyImpact > 1000)
        .map((leak) => ({
          type: 'money_leak' as const,
          severity: leak.monthlyImpact > 5000 ? 'high' : 'medium',
          title: `Money Leak in ${leak.category}`,
          message: `You're spending ₹${leak.totalAmount.toFixed(2)} on small purchases in ${leak.category}. This adds up to ₹${leak.monthlyImpact.toFixed(2)} monthly!`,
          actionable: true,
          suggestedAction: `Try to reduce small expenses in ${leak.category} or set a daily limit for this category.`,
          data: {
            category: leak.category,
            monthlyImpact: leak.monthlyImpact,
            count: leak.count,
          },
        }))
    } catch (error) {
      logger.error(`❌ Error checking money leaks: ${error}`)
      return []
    }
  }

  /**
   * Check for high spending in a category
   */
  private static async checkHighSpending(userId: string): Promise<SpendingInsight[]> {
    try {
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const expenses = await Expense.find({
        createdBy: userId,
        isDeleted: false,
        date: { $gte: thirtyDaysAgo },
      })

      const categoryTotals: Record<string, number> = {}
      let totalSpent = new Decimal(0)

      for (const exp of expenses) {
        const amount = exp.amount instanceof Decimal ? exp.amount : new Decimal(String(exp.amount))
        const category = exp.main_category || exp.category

        categoryTotals[category] = (categoryTotals[category] || 0) + amount.toNumber()
        totalSpent = totalSpent.plus(amount)
      }

      const insights: SpendingInsight[] = []
      const averagePerCategory = totalSpent.toNumber() / Object.keys(categoryTotals).length

      for (const [category, amount] of Object.entries(categoryTotals)) {
        if (amount > averagePerCategory * 1.5) {
          insights.push({
            type: 'high_spending',
            severity: amount > averagePerCategory * 2.5 ? 'high' : 'medium',
            title: `High Spending in ${category}`,
            message: `You spent ₹${amount.toFixed(2)} on ${category} in the last 30 days, which is ${((amount / averagePerCategory - 1) * 100).toFixed(0)}% above your average.`,
            actionable: true,
            suggestedAction: `Consider reducing spending on ${category} or reviewing if these expenses are necessary.`,
            data: {
              category,
              amount,
              average: averagePerCategory,
              percentage: ((amount / averagePerCategory - 1) * 100).toFixed(0),
            },
          })
        }
      }

      return insights
    } catch (error) {
      logger.error(`❌ Error checking high spending: ${error}`)
      return []
    }
  }

  /**
   * Check for budget breaches
   */
  private static async checkBudgetBreach(userId: string): Promise<SpendingInsight[]> {
    try {
      const exceededAlerts = await BudgetWarningService.getExceededAlerts(userId)

      return exceededAlerts.map((alert) => ({
        type: 'budget_breach',
        severity: 'high',
        title: `Budget Exceeded: ${alert.category}`,
        message: `You've exceeded your ${alert.category} budget. Spent ₹${alert.spent.toFixed(2)} out of ₹${alert.limit.toFixed(2)}.`,
        actionable: true,
        suggestedAction: `Be careful with ${alert.category} spending this period. Plan your expenses carefully.`,
        data: {
          category: alert.category,
          spent: alert.spent,
          limit: alert.limit,
          exceeded: (alert.spent - alert.limit).toFixed(2),
        },
      }))
    } catch (error) {
      logger.error(`❌ Error checking budget breach: ${error}`)
      return []
    }
  }

  /**
   * Check for unusual expenses (outliers)
   */
  private static async checkUnusualExpense(userId: string): Promise<SpendingInsight[]> {
    try {
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const expenses = await Expense.find({
        createdBy: userId,
        isDeleted: false,
        date: { $gte: thirtyDaysAgo },
      })

      const insights: SpendingInsight[] = []
      const categoryExpenses: Record<string, number[]> = {}

      for (const exp of expenses) {
        const amount = exp.amount instanceof Decimal ? exp.amount.toNumber() : Number(exp.amount)
        const category = exp.main_category || exp.category

        if (!categoryExpenses[category]) categoryExpenses[category] = []
        categoryExpenses[category].push(amount)
      }

      // Find outliers (expenses significantly higher than average)
      for (const [category, amounts] of Object.entries(categoryExpenses)) {
        if (amounts.length < 3) continue

        const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length
        const stdDev = Math.sqrt(amounts.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / amounts.length)
        const outliers = amounts.filter((a) => a > avg + 2 * stdDev)

        if (outliers.length > 0) {
          insights.push({
            type: 'unusual_expense',
            severity: 'medium',
            title: `Unusual Expense in ${category}`,
            message: `You had an unusually high expense in ${category}. Amount: ₹${Math.max(...outliers).toFixed(2)} (avg: ₹${avg.toFixed(2)}).`,
            actionable: false,
            data: {
              category,
              unusualAmount: Math.max(...outliers),
              average: avg,
            },
          })
        }
      }

      return insights
    } catch (error) {
      logger.error(`❌ Error checking unusual expenses: ${error}`)
      return []
    }
  }

  /**
   * Check for savings opportunities
   */
  private static async checkSavingsOpportunity(userId: string): Promise<SpendingInsight[]> {
    try {
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const [expenses, incomes] = await Promise.all([
        Expense.find({
          createdBy: userId,
          isDeleted: false,
          date: { $gte: thirtyDaysAgo },
        }),
        Income.find({
          userId,
          date: { $gte: thirtyDaysAgo },
        }),
      ])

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

      const savings = totalIncome.minus(totalExpense)
      const savingsRate = totalIncome.isZero() ? 0 : savings.div(totalIncome).times(100).toNumber()

      const insights: SpendingInsight[] = []

      if (savingsRate < 20) {
        insights.push({
          type: 'savings_opportunity',
          severity: savingsRate < 0 ? 'high' : 'medium',
          title: 'Low Savings Rate',
          message: `Your savings rate is ${savingsRate.toFixed(0)}%. Try to aim for at least 20% of your income.`,
          actionable: true,
          suggestedAction: 'Review your discretionary spending and try to reduce unnecessary expenses.',
          data: {
            savingsRate,
            savings: savings.toNumber(),
            income: totalIncome.toNumber(),
            expense: totalExpense.toNumber(),
          },
        })
      }

      return insights
    } catch (error) {
      logger.error(`❌ Error checking savings opportunities: ${error}`)
      return []
    }
  }

  /**
   * Check for spending trends
   */
  private static async checkSpendingTrend(userId: string): Promise<SpendingInsight[]> {
    try {
      const sixtyDaysAgo = new Date()
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60)

      const expenses = await Expense.find({
        createdBy: userId,
        isDeleted: false,
        date: { $gte: sixtyDaysAgo },
      })

      const thisMonth = new Date()
      const thisMonthStart = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1)

      const lastMonth = new Date(thisMonth)
      lastMonth.setMonth(lastMonth.getMonth() - 1)
      const lastMonthStart = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1)
      const lastMonthEnd = new Date(lastMonthStart)
      lastMonthEnd.setMonth(lastMonthEnd.getMonth() + 1)
      lastMonthEnd.setDate(0)

      let thisMonthTotal = new Decimal(0)
      let lastMonthTotal = new Decimal(0)

      for (const exp of expenses) {
        const amount = exp.amount instanceof Decimal ? exp.amount : new Decimal(String(exp.amount))

        if (exp.date >= thisMonthStart) {
          thisMonthTotal = thisMonthTotal.plus(amount)
        } else if (exp.date >= lastMonthStart && exp.date <= lastMonthEnd) {
          lastMonthTotal = lastMonthTotal.plus(amount)
        }
      }

      const thisMonthNum = thisMonthTotal.toNumber()
      const lastMonthNum = lastMonthTotal.toNumber()
      const change = thisMonthNum - lastMonthNum
      const changePercent = lastMonthNum === 0 ? 0 : (change / lastMonthNum) * 100

      const insights: SpendingInsight[] = []

      if (Math.abs(changePercent) > 20) {
        insights.push({
          type: 'trend',
          severity: changePercent > 30 ? 'high' : 'medium',
          title: changePercent > 0 ? 'Spending Increased' : 'Spending Decreased',
          message: `Your spending is ${changePercent > 0 ? 'up' : 'down'} ${Math.abs(changePercent).toFixed(0)}% compared to last month.`,
          actionable: changePercent > 0,
          suggestedAction: changePercent > 0 ? 'Monitor your spending closely this month.' : undefined,
          data: {
            thisMonth: thisMonthNum,
            lastMonth: lastMonthNum,
            changePercent: changePercent.toFixed(0),
          },
        })
      }

      return insights
    } catch (error) {
      logger.error(`❌ Error checking spending trends: ${error}`)
      return []
    }
  }
}
