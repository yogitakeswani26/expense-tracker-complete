import { RegretEntry } from '../models'
import Decimal from 'decimal.js'

export class RegretService {
  static async addRegret(userId: string, data: any) {
    const regret = new RegretEntry({
      userId,
      expenseId: data.expenseId,
      amount: new Decimal(data.amount),
      category: data.category,
      description: data.description,
      regretLevel: data.regretLevel,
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

    return {
      totalRegrettedAmount: totalAmount.toNumber(),
      totalRegrets: regrets.length,
      averageRegretLevel: avgRegretLevel.toFixed(1),
      categories: [...new Set(regrets.map((r) => r.category))],
    }
  }
}
