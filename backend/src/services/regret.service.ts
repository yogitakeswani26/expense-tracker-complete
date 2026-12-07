import { Expense, RegretEntry } from '../models'
import Decimal from 'decimal.js'
import { CreateRegretInput } from '../validators/schemas'
import { AppError } from '../middleware/errorHandler'

export class RegretService {
  static async addRegret(userId: string, data: CreateRegretInput) {
    if (data.expenseId) {
      const expense = await Expense.findOne({ _id: data.expenseId, createdBy: userId, isDeleted: false })
      if (!expense) throw new AppError('Expense not found', 404)
    }

    const regret = new RegretEntry({
      userId,
      expenseId: data.expenseId || undefined,
      amount: new Decimal(data.amount),
      category: data.category,
      description: data.description,
      regretLevel: data.regretLevel,
      lessonsLearned: data.lessonsLearned,
      date: new Date(),
    })
    await regret.save()
    return regret
  }

  static async getRegrets(userId: string) {
    return await RegretEntry.find({ userId }).sort({ regretLevel: -1, date: -1 })
  }

  static async getRegretStats(userId: string) {
    const regrets = await RegretEntry.find({ userId })
    let totalAmount = new Decimal(0)

    for (const regret of regrets) {
      const amount = regret.amount instanceof Decimal ? regret.amount : new Decimal(String(regret.amount))
      totalAmount = totalAmount.plus(amount)
    }

    const avgRegretLevel = regrets.length > 0 ? regrets.reduce((sum, r) => sum + r.regretLevel, 0) / regrets.length : 0
    const amounts = regrets.map((regret) => (
      regret.amount instanceof Decimal ? regret.amount.toNumber() : Number(regret.amount)
    ))
    const countsByCategory = regrets.reduce<Record<string, number>>((counts, regret) => {
      counts[regret.category] = (counts[regret.category] || 0) + 1
      return counts
    }, {})
    const mostRegrattedCategory = Object.entries(countsByCategory)
      .sort(([, countA], [, countB]) => countB - countA)[0]?.[0] || 'none'

    return {
      totalRegrettedAmount: totalAmount.toNumber(),
      totalEntries: regrets.length,
      totalRegrets: regrets.length,
      averageRegretLevel: avgRegretLevel,
      highestRegret: amounts.length > 0 ? Math.max(...amounts) : 0,
      lowestRegret: amounts.length > 0 ? Math.min(...amounts) : 0,
      mostRegrattedCategory,
      categories: [...new Set(regrets.map((r) => r.category))],
    }
  }
}
