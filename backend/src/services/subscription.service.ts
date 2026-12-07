import { Subscription } from '../models'
import Decimal from 'decimal.js'
import logger from '../utils/logger'
import { CreateSubscriptionInput, UpdateSubscriptionInput } from '../validators/schemas'

export class SubscriptionService {
  static async createSubscription(userId: string, data: CreateSubscriptionInput) {
    const sub = new Subscription({
      userId,
      name: data.name,
      amount: new Decimal(data.amount),
      category: data.category,
      frequency: data.frequency || 'monthly',
      startDate: new Date(),
      nextBillingDate: data.nextBillingDate ? new Date(data.nextBillingDate) : new Date(),
      notes: data.notes,
    })
    await sub.save()
    logger.info(`✅ Subscription created: ${sub._id}`)
    return sub
  }

  static async updateSubscription(userId: string, subId: string, data: UpdateSubscriptionInput) {
    const sub = await Subscription.findOne({ _id: subId, userId, isActive: true })
    if (!sub) throw new Error('Not found')

    if (data.name !== undefined) sub.name = data.name
    if (data.amount !== undefined) sub.amount = new Decimal(data.amount)
    if (data.category !== undefined) sub.category = data.category
    if (data.frequency !== undefined) sub.frequency = data.frequency
    if (data.nextBillingDate !== undefined) sub.nextBillingDate = new Date(data.nextBillingDate)
    if (data.notes !== undefined) sub.notes = data.notes

    await sub.save()
    logger.info(`✅ Subscription updated: ${subId}`)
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
    const subs = await Subscription.find({ userId, isActive: true })
    let total = new Decimal(0)
    for (const sub of subs) {
      const amount = sub.amount instanceof Decimal ? sub.amount : new Decimal(String(sub.amount))
      const monthlyAmount = sub.frequency === 'weekly'
        ? amount.times(52).div(12)
        : sub.frequency === 'yearly'
          ? amount.div(12)
          : amount
      total = total.plus(monthlyAmount)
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
