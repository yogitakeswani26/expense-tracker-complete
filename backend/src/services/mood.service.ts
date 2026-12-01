import { MoodEntry } from '../models'
import Decimal from 'decimal.js'

export class MoodService {
  static async addMoodEntry(userId: string, data: any) {
    const entry = new MoodEntry({
      userId,
      mood: data.mood,
      amount: new Decimal(data.amount),
      category: data.category,
      note: data.note,
      date: data.date || new Date(),
    })
    await entry.save()
    return entry
  }

  static async getMoodStats(userId: string) {
    const entries = await MoodEntry.find({ userId })
    const moodStats: any = { happy: 0, calm: 0, stressed: 0, bored: 0 }
    let totalAmount = new Decimal(0)

    for (const entry of entries) {
      moodStats[entry.mood]++
      const amount = entry.amount instanceof Decimal ? entry.amount : new Decimal(String(entry.amount))
      totalAmount = totalAmount.plus(amount)
    }

    return {
      moodBreakdown: moodStats,
      totalSpent: totalAmount.toNumber(),
      averagePerTransaction: entries.length > 0 ? totalAmount.div(entries.length).toNumber() : 0,
    }
  }

  static async getMoodTrend(userId: string, days: number = 30) {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const entries = await MoodEntry.find({ userId, date: { $gte: startDate } }).sort({ date: 1 })
    return entries
  }
}
