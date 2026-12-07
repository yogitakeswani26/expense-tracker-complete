import { MoneyDiary } from '../models'
import mongoose from 'mongoose'
import { AppError } from '../middleware/errorHandler'
import Decimal from 'decimal.js'
import { CreateDiaryInput, UpdateDiaryInput } from '../validators/schemas'

export class DiaryService {
  static async addEntry(userId: string, data: CreateDiaryInput) {
    const diary = new MoneyDiary({
      userId,
      title: data.title,
      content: data.content,
      mood: data.mood,
      category: data.category,
      amount: data.amount === undefined ? undefined : new Decimal(data.amount),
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

  static async updateEntry(userId: string, entryId: string, data: UpdateDiaryInput) {
    if (!mongoose.Types.ObjectId.isValid(entryId)) {
      throw new Error('Invalid entry ID')
    }

    const entry = await MoneyDiary.findOneAndUpdate(
      { _id: entryId, userId },
      { ...data, updatedAt: new Date() },
      { new: true }
    )

    if (!entry) throw new AppError('Entry not found', 404)

    return entry
  }

  static async deleteEntry(userId: string, entryId: string) {
    if (!mongoose.Types.ObjectId.isValid(entryId)) {
      throw new Error('Invalid entry ID')
    }

    const entry = await MoneyDiary.findOneAndDelete({ _id: entryId, userId })
    if (!entry) throw new AppError('Entry not found', 404)
    return { success: true }
  }
}
