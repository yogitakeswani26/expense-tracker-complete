import { MoneyDiary } from '../models'

export class DiaryService {
  static async addEntry(userId: string, entry: string, mood: string, amount?: number) {
    const diary = new MoneyDiary({
      userId,
      entry,
      mood,
      amount: amount ? amount : undefined,
      date: new Date(),
    })
    await diary.save()
    return diary
  }

  static async getEntries(userId: string, days: number = 30) {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    return await MoneyDiary.find({ userId, date: { $gte: startDate } }).sort({ date: -1 })
  }

  static async getTodayEntry(userId: string) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    return await MoneyDiary.findOne({ userId, date: { $gte: today, $lt: tomorrow } })
  }
}
