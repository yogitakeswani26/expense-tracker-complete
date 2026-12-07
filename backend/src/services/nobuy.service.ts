import { NoBuyItem } from '../models'
import Decimal from 'decimal.js'
import { AppError } from '../middleware/errorHandler'

export class NoBuyService {
  static async addItem(userId: string, name: string, price: number, category: string, priority: string) {
    const item = new NoBuyItem({
      userId,
      name,
      price: new Decimal(price),
      category,
      priority,
      daysAvoided: 0,
      addedDate: new Date(),
    })
    await item.save()
    return item
  }

  static async getItems(userId: string) {
    return await NoBuyItem.find({ userId }).sort({ daysAvoided: -1 })
  }

  static async updateDaysAvoided(userId: string, itemId: string) {
    const item = await NoBuyItem.findOne({ _id: itemId, userId })
    if (!item) throw new AppError('Not found', 404)

    const days = Math.floor((new Date().getTime() - item.addedDate.getTime()) / (1000 * 60 * 60 * 24))
    item.daysAvoided = days
    await item.save()
    return item
  }

  static async removeItem(userId: string, itemId: string) {
    await NoBuyItem.deleteOne({ _id: itemId, userId })
  }

  static async getMoneySaved(userId: string) {
    const items = await NoBuyItem.find({ userId })
    let total = new Decimal(0)

    for (const item of items) {
      const price = item.price instanceof Decimal ? item.price : new Decimal(String(item.price))
      total = total.plus(price)
    }

    return total.toNumber()
  }
}
