import { Expense, Family } from '../models'
import { CreateExpenseInput, UpdateExpenseInput, GetExpensesInput } from '../validators/schemas'
import logger from '../utils/logger'
import Decimal from 'decimal.js'
import { mapLegacyCategory } from '../constants/categories'
import { AppError } from '../middleware/errorHandler'

export class ExpenseService {
  static async createExpense(userId: string, data: CreateExpenseInput & { familyId?: string }) {
    if (data.familyId) {
      const family = await Family.findOne({ _id: data.familyId, 'members.userId': userId })
      if (!family) throw new AppError('Family not found', 404)
    }

    const categoryData = data.main_category && data.sub_category
      ? { main_category: data.main_category, sub_category: data.sub_category }
      : mapLegacyCategory(data.category || 'other')

    const expense = new Expense({
      familyId: data.familyId,
      createdBy: userId,
      amount: new Decimal(data.amount),
      category: data.category || categoryData.main_category,
      main_category: categoryData.main_category,
      sub_category: categoryData.sub_category,
      description: data.description,
      date: data.date ? new Date(data.date) : new Date(),
      tags: data.tags || [],
      isRecurring: data.isRecurring || false,
      recurringPattern: data.recurringPattern,
    })
    await expense.save()
    logger.info(`✅ Expense created: ${expense._id}`)
    return expense
  }

  static async getExpenses(userId: string, filters: GetExpensesInput) {
    const query: any = { createdBy: userId, isDeleted: false }

    if (filters.category) query.category = filters.category
    if (filters.startDate || filters.endDate) {
      query.date = {}
      if (filters.startDate) query.date.$gte = new Date(filters.startDate)
      if (filters.endDate) query.date.$lte = new Date(filters.endDate)
    }

    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .skip(filters.skip)
      .limit(filters.limit)
    return expenses
  }

  static async updateExpense(userId: string, expenseId: string, data: UpdateExpenseInput) {
    const expense = await Expense.findById(expenseId)
    if (!expense || expense.createdBy.toString() !== userId) {
      throw new Error('Not found')
    }

    if (data.amount) expense.amount = new Decimal(data.amount)
    if (data.category) expense.category = data.category
    if (data.main_category) expense.main_category = data.main_category
    if (data.sub_category) expense.sub_category = data.sub_category
    if (data.main_category || data.sub_category) {
      expense.category = `${data.main_category || expense.main_category} - ${data.sub_category || expense.sub_category}`
    }
    if (data.description) expense.description = data.description
    if (data.date) expense.date = new Date(data.date)
    if (data.tags) expense.tags = data.tags

    await expense.save()
    logger.info(`✅ Expense updated: ${expenseId}`)
    return expense
  }

  static async deleteExpense(userId: string, expenseId: string) {
    const expense = await Expense.findById(expenseId)
    if (!expense || expense.createdBy.toString() !== userId) {
      throw new Error('Not found')
    }
    await Expense.updateOne({ _id: expenseId }, { isDeleted: true, deletedAt: new Date() })
    logger.info(`✅ Expense deleted: ${expenseId}`)
  }

  static async getExpensesByCategory(userId: string) {
    const expenses = await Expense.find({ createdBy: userId, isDeleted: false })
    const byCategory: Record<string, number> = {}

    for (const exp of expenses) {
      const amount = exp.amount instanceof Decimal ? exp.amount.toNumber() : Number(exp.amount)
      byCategory[exp.category] = (byCategory[exp.category] || 0) + amount
    }

    return byCategory
  }

  static async getTotalSpent(userId: string, startDate?: Date, endDate?: Date) {
    const query: any = { createdBy: userId, isDeleted: false }
    if (startDate || endDate) {
      query.date = {}
      if (startDate) query.date.$gte = startDate
      if (endDate) query.date.$lte = endDate
    }

    const expenses = await Expense.find(query)
    let total = new Decimal(0)

    for (const exp of expenses) {
      const amount = exp.amount instanceof Decimal ? exp.amount : new Decimal(String(exp.amount))
      total = total.plus(amount)
    }

    return total.toNumber()
  }
}
