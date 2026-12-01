import { Expense, User, Family } from '../models'
import { CreateExpenseInput } from '../validators/schemas'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export class ExpenseService {
  static async createExpense(userId: string, data: CreateExpenseInput) {
    try {
      const user = await User.findById(userId)
      if (!user) throw new Error('User not found')

      const expense = new Expense({
        createdBy: userId,
        amount: new Decimal(data.amount),
        category: data.category,
        description: data.description,
        date: data.date || new Date(),
      })

      await expense.save()
      logger.info(`✅ Expense created: ${expense._id}`)
      return expense
    } catch (error: any) {
      logger.error('Create expense failed:', error.message)
      throw error
    }
  }

  static async getExpenses(userId: string, filters?: { category?: string; month?: number }) {
    try {
      const query: any = { createdBy: userId }

      if (filters?.category) {
        query.category = filters.category
      }

      if (filters?.month) {
        const startOfMonth = new Date(new Date().getFullYear(), filters.month - 1, 1)
        const endOfMonth = new Date(new Date().getFullYear(), filters.month, 0)
        query.date = { $gte: startOfMonth, $lte: endOfMonth }
      }

      const expenses = await Expense.find(query).sort({ date: -1 })
      return expenses
    } catch (error: any) {
      logger.error('Get expenses failed:', error.message)
      throw error
    }
  }

  static async updateExpense(userId: string, expenseId: string, data: Partial<CreateExpenseInput>) {
    try {
      const expense = await Expense.findById(expenseId)
      if (!expense) throw new Error('Expense not found')

      if (expense.createdBy.toString() !== userId) {
        throw new Error('Unauthorized')
      }

      if (data.amount) expense.amount = new Decimal(data.amount)
      if (data.category) expense.category = data.category
      if (data.description) expense.description = data.description
      if (data.date) expense.date = new Date(data.date)

      await expense.save()
      logger.info(`✅ Expense updated: ${expenseId}`)
      return expense
    } catch (error: any) {
      logger.error('Update expense failed:', error.message)
      throw error
    }
  }

  static async deleteExpense(userId: string, expenseId: string) {
    try {
      const expense = await Expense.findById(expenseId)
      if (!expense) throw new Error('Expense not found')

      if (expense.createdBy.toString() !== userId) {
        throw new Error('Unauthorized')
      }

      await Expense.deleteOne({ _id: expenseId })
      logger.info(`✅ Expense deleted: ${expenseId}`)
      return { success: true }
    } catch (error: any) {
      logger.error('Delete expense failed:', error.message)
      throw error
    }
  }

  static async getAnalytics(userId: string, month?: number) {
    try {
      const query: any = { createdBy: userId }

      if (month) {
        const startOfMonth = new Date(new Date().getFullYear(), month - 1, 1)
        const endOfMonth = new Date(new Date().getFullYear(), month, 0)
        query.date = { $gte: startOfMonth, $lte: endOfMonth }
      }

      const expenses = await Expense.find(query)

      // Calculate totals by category
      const byCategory: Record<string, number> = {}
      let total = 0

      expenses.forEach((exp) => {
        const amount = Number(exp.amount)
        byCategory[exp.category] = (byCategory[exp.category] || 0) + amount
        total += amount
      })

      return {
        total,
        count: expenses.length,
        byCategory,
        average: expenses.length > 0 ? total / expenses.length : 0,
      }
    } catch (error: any) {
      logger.error('Get analytics failed:', error.message)
      throw error
    }
  }
}
