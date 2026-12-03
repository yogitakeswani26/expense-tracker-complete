import { Settlement, Expense, SplitHistory } from '../models'
import { CreateSettlementInput } from '../validators/schemas'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export class SettlementService {
  static async createSettlement(userId: string, data: CreateSettlementInput & { familyId?: string }) {
    const settlement = new Settlement({
      familyId: data.familyId,
      fromUser: data.fromUserId,
      toUser: data.toUserId,
      amount: new Decimal(data.amount),
      status: 'pending',
      method: data.method,
      note: data.note,
    })
    await settlement.save()
    logger.info(`✅ Settlement created: ${settlement._id}`)
    return settlement
  }

  static async getPendingSettlements(userId: string) {
    const settlements = await Settlement.find({
      $or: [
        { fromUser: userId, status: 'pending' },
        { toUser: userId, status: 'pending' },
      ],
    })
      .populate('fromUser', 'name email')
      .populate('toUser', 'name email')
      .sort({ createdAt: -1 })

    return settlements
  }

  static async getAllSettlements(userId: string) {
    const settlements = await Settlement.find({
      $or: [{ fromUser: userId }, { toUser: userId }],
    })
      .populate('fromUser', 'name email')
      .populate('toUser', 'name email')
      .sort({ createdAt: -1 })

    return settlements
  }

  static async settlePayment(userId: string, settlementId: string, data: any) {
    const settlement = await Settlement.findById(settlementId)
    if (!settlement) throw new Error('Not found')

    if (settlement.toUser.toString() !== userId && settlement.fromUser.toString() !== userId) {
      throw new Error('Unauthorized')
    }

    settlement.status = 'settled'
    settlement.settledAt = new Date()
    settlement.settledBy = userId as any
    if (data.method) settlement.method = data.method

    await settlement.save()
    logger.info(`✅ Settlement settled: ${settlementId}`)
    return settlement
  }

  static async rejectSettlement(userId: string, settlementId: string) {
    const settlement = await Settlement.findById(settlementId)
    if (!settlement) throw new Error('Not found')

    if (settlement.toUser.toString() !== userId && settlement.fromUser.toString() !== userId) {
      throw new Error('Unauthorized')
    }

    settlement.status = 'rejected'
    await settlement.save()
    logger.info(`✅ Settlement rejected: ${settlementId}`)
    return settlement
  }

  static async getSettlementSummary(userId: string) {
    const settlements = await Settlement.find({
      $or: [{ fromUser: userId }, { toUser: userId }],
    })

    let youOwe = new Decimal(0)
    let owedToYou = new Decimal(0)

    for (const settlement of settlements) {
      const amount = settlement.amount instanceof Decimal ? settlement.amount : new Decimal(String(settlement.amount))

      if (settlement.fromUser.toString() === userId && settlement.status === 'pending') {
        youOwe = youOwe.plus(amount)
      } else if (settlement.toUser.toString() === userId && settlement.status === 'pending') {
        owedToYou = owedToYou.plus(amount)
      }
    }

    return {
      youOwe: youOwe.toNumber(),
      owedToYou: owedToYou.toNumber(),
      netBalance: owedToYou.minus(youOwe).toNumber(),
      pendingCount: settlements.filter((s) => s.status === 'pending').length,
      settledCount: settlements.filter((s) => s.status === 'settled').length,
    }
  }

  static async calculateSplits(expenseId: string, userId: string) {
    const expense = await Expense.findById(expenseId)
    if (!expense) throw new Error('Not found')

    const amount = expense.amount instanceof Decimal ? expense.amount : new Decimal(String(expense.amount))
    const splits = []

    if (expense.splits && expense.splits.length > 0) {
      for (const split of expense.splits) {
        const splitAmount = split.percentage ? amount.times(split.percentage).div(100) : split.amount

        splits.push({
          userId: split.userId,
          amount: splitAmount.toNumber(),
          status: split.settled ? 'settled' : 'pending',
        })
      }
    }

    return splits
  }
}
