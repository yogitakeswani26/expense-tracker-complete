import { Subscription } from '../models'
import Decimal from 'decimal.js'
import logger from '../utils/logger'

export class SubscriptionService {
  static async createSubscription(userId: string, data: any) {
    const sub = new Subscription({
      userId,
      name: data.name,
      amount: new Decimal(data.amount),
      category: data.category,
      frequency: data.frequency || 'monthly',
      startDate: data.startDate || new Date(),
      nextBillingDate: data.nextBillingDate || new Date(),
      notes: data.notes,
    })
    await sub.save()
    logger.info(`✅ Subscription created: ${sub._id}`)
    return sub
  }

  static async getSubscriptions(userId: string) {
    const subs = await Subscription.find({ userId, isActive: true }).sort({ nextBillingDate: 1 })
    return subs
  }

  static async cancelSubscription(userId: string, subId: string) {
    await Subscription.updateOne({ _id: subId, userId }, { isActive: false, endDate: new Date() })
    logger.info(`✅ Subscription cancelled: ${subId}`)
  }

  static async getMonthlyCost(userId: string) {
    const subs = await Subscription.find({ userId, isActive: true, frequency: 'monthly' })
    let total = new Decimal(0)
    for (const sub of subs) {
      const amount = sub.amount instanceof Decimal ? sub.amount : new Decimal(String(sub.amount))
      total = total.plus(amount)
    }
    return total.toNumber()
  }

  static async getYearlyCost(userId: string) {
    const subs = await Subscription.find({ userId, isActive: true })
    let total = new Decimal(0)
    for (const sub of subs) {
      const amount = sub.amount instanceof Decimal ? sub.amount : new Decimal(String(sub.amount))
      const multiplier = sub.frequency === 'monthly' ? 12 : sub.frequency === 'weekly' ? 52 : 1
      total = total.plus(amount.times(multiplier))
    }
    return total.toNumber()
  }
}
