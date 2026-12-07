import { Income, type IIncome } from '../models'
import { CreateIncomeInput, UpdateIncomeInput } from '../validators/schemas'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

const INCOME_SOURCE_TYPES: Record<string, IIncome['income_source']> = {
  salary: 'Salary',
  business: 'Business',
  freelance: 'Business',
  investment: 'Investments',
  investments: 'Investments',
  other: 'Other',
  bonus: 'Other',
  rental: 'Other',
  gift: 'Other',
}

export function normalizeIncomeSource(source: string): IIncome['income_source'] {
  return INCOME_SOURCE_TYPES[source.trim().toLowerCase()] || 'Other'
}

export class IncomeService {
  static async createIncome(userId: string, data: CreateIncomeInput) {
    const source = data.source || data.income_source || 'Other'
    const income = new Income({
      userId,
      amount: new Decimal(data.amount),
      source,
      income_source: data.income_source || normalizeIncomeSource(source),
      date: data.date ? new Date(data.date) : new Date(),
      notes: data.notes,
      isRecurring: data.isRecurring || false,
      recurringPattern: data.recurringPattern,
    })
    await income.save()
    logger.info(`✅ Income created: ${income._id}`)
    return income
  }

  static async getIncomes(userId: string, filters: any) {
    const query: any = { userId }
    if (filters.startDate) query.date = { ...query.date, $gte: filters.startDate }
    if (filters.endDate) query.date = { ...query.date, $lte: filters.endDate }

    const incomes = await Income.find(query)
      .sort({ date: -1 })
      .skip(filters.skip || 0)
      .limit(filters.limit || 50)
    return incomes
  }

  static async updateIncome(userId: string, incomeId: string, data: UpdateIncomeInput) {
    const income = await Income.findById(incomeId)
    if (!income || income.userId.toString() !== userId) {
      throw new Error('Not found')
    }

    if (data.amount) income.amount = new Decimal(data.amount)
    if (data.source) {
      income.source = data.source
      if (!data.income_source) income.income_source = normalizeIncomeSource(data.source)
    }
    if (data.income_source) income.income_source = data.income_source
    if (data.date) income.date = new Date(data.date)
    if (data.notes) income.notes = data.notes

    await income.save()
    logger.info(`✅ Income updated: ${incomeId}`)
    return income
  }

  static async getTotalIncome(userId: string, startDate?: Date, endDate?: Date) {
    const query: any = { userId }
    if (startDate || endDate) {
      query.date = {}
      if (startDate) query.date.$gte = startDate
      if (endDate) query.date.$lte = endDate
    }

    const incomes = await Income.find(query)
    let total = new Decimal(0)

    for (const inc of incomes) {
      const amount = inc.amount instanceof Decimal ? inc.amount : new Decimal(String(inc.amount))
      total = total.plus(amount)
    }

    return total.toNumber()
  }

  static async getIncomeBySource(userId: string) {
    const incomes = await Income.find({ userId })
    const bySource: Record<string, number> = {}

    for (const inc of incomes) {
      const amount = inc.amount instanceof Decimal ? inc.amount.toNumber() : Number(inc.amount)
      bySource[inc.source] = (bySource[inc.source] || 0) + amount
    }

    return bySource
  }
}
