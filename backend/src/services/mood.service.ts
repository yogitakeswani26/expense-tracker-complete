import { Expense, MoodEntry } from '../models'
import Decimal from 'decimal.js'
import { CreateMoodEntryInput } from '../validators/schemas'

export class MoodService {
  static async addMoodEntry(userId: string, data: CreateMoodEntryInput) {
    const entry = new MoodEntry({
      userId,
      mood: data.mood,
      amount: data.amount === undefined ? undefined : new Decimal(data.amount),
      category: data.category,
      note: data.notes,
      date: data.date || new Date(),
    })
    await entry.save()
    return entry
  }

  static async getMoodStats(userId: string) {
    const entries = await MoodEntry.find({ userId })
    const moodStats: Record<string, number> = { happy: 0, calm: 0, stressed: 0, bored: 0 }
    const legacyScores: Record<string, number> = { happy: 8, calm: 6, stressed: 3, bored: 4 }
    let totalAmount = new Decimal(0)
    let totalMoodScore = 0

    for (const entry of entries) {
      const score = typeof entry.mood === 'number' ? entry.mood : legacyScores[entry.mood]
      const key = typeof entry.mood === 'number' ? String(entry.mood) : entry.mood
      moodStats[key] = (moodStats[key] || 0) + 1
      totalMoodScore += score || 0
      if (entry.amount !== undefined) {
        const amount = entry.amount instanceof Decimal ? entry.amount : new Decimal(String(entry.amount))
        totalAmount = totalAmount.plus(amount)
      }
    }

    return {
      moodBreakdown: moodStats,
      averageMood: entries.length > 0 ? totalMoodScore / entries.length : 0,
      totalSpent: totalAmount.toNumber(),
      averagePerTransaction: entries.length > 0 ? totalAmount.div(entries.length).toNumber() : 0,
    }
  }

  static async getMoodTrend(userId: string, days: number = 30) {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const entries = await MoodEntry.find({ userId, date: { $gte: startDate } }).sort({ date: 1 })
    const legacyScores: Record<string, number> = { happy: 8, calm: 6, stressed: 3, bored: 4 }
    const expenses = await Expense.find({
      createdBy: userId,
      isDeleted: false,
      date: { $gte: startDate },
    })
    const dailySpending = new Map<string, { amount: Decimal; categories: Map<string, Decimal> }>()

    for (const expense of expenses) {
      const key = expense.date.toISOString().slice(0, 10)
      const amount = expense.amount instanceof Decimal ? expense.amount : new Decimal(String(expense.amount))
      const category = expense.main_category || expense.category
      const daily = dailySpending.get(key) || { amount: new Decimal(0), categories: new Map<string, Decimal>() }
      daily.amount = daily.amount.plus(amount)
      daily.categories.set(category, (daily.categories.get(category) || new Decimal(0)).plus(amount))
      dailySpending.set(key, daily)
    }

    return entries.map((entry) => {
      const daily = dailySpending.get(entry.date.toISOString().slice(0, 10))
      const topDailyCategory = daily
        ? [...daily.categories.entries()].sort(([, amountA], [, amountB]) => amountB.comparedTo(amountA))[0]?.[0]
        : undefined
      const recordedAmount = entry.amount instanceof Decimal
        ? entry.amount.toNumber()
        : entry.amount === undefined ? undefined : Number(entry.amount)

      return {
        _id: entry._id.toString(),
        mood: typeof entry.mood === 'number' ? entry.mood : legacyScores[entry.mood] || 5,
        amount: recordedAmount ?? daily?.amount.toNumber() ?? 0,
        category: entry.category || topDailyCategory,
        notes: entry.note,
        date: entry.date,
      }
    })
  }
}
