import { MoneyDiary } from '../models'
import mongoose from 'mongoose'

export class DiaryService {
  static async addEntry(userId: string, title: string, content: string, mood?: string, amount?: number) {
    const diary = new MoneyDiary({
      userId,
      title,
      content,
      mood: mood || undefined,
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

  static async updateEntry(userId: string, entryId: string, title: string, content: string) {
    if (!mongoose.Types.ObjectId.isValid(entryId)) {
      throw new Error('Invalid entry ID')
    }

    const entry = await MoneyDiary.findByIdAndUpdate(
      entryId,
      { title, content, updatedAt: new Date() },
      { new: true }
    )

    if (!entry) {
      throw new Error('Entry not found')
    }

    if (entry.userId.toString() !== userId) {
      throw new Error('Unauthorized')
    }

    return entry
  }

  static async deleteEntry(userId: string, entryId: string) {
    if (!mongoose.Types.ObjectId.isValid(entryId)) {
      throw new Error('Invalid entry ID')
    }

    const entry = await MoneyDiary.findById(entryId)

    if (!entry) {
      throw new Error('Entry not found')
    }

    if (entry.userId.toString() !== userId) {
      throw new Error('Unauthorized')
    }

    await MoneyDiary.findByIdAndDelete(entryId)
    return { success: true }
  }
}
