import { UdhaarEntry, User } from '../models'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export type UdhaarType = 'owe' | 'owed'

export interface UdhaarRecord {
  id: string
  type: UdhaarType
  otherUserId?: string
  otherUserName: string
  amount: number
  description: string
  date: Date
  settled: boolean
  settledDate?: Date
  method?: string
  note?: string
}

export interface BalanceBreakdown {
  totalOwed: number
  totalOwing: number
  netBalance: number
  byPerson: Array<{
    userId: string
    userName: string
    amount: number
    type: 'owe' | 'owed'
  }>
}

export class UdhaarService {
  /**
   * Add an udhaar entry (borrow/lend)
   * @param userId - User ID of the person recording
   * @param type - Whether the user owes or is owed
   * @param personName - Name of the other person
   * @param amount - Amount
   * @param description - Description
   */
  static async addUdhaar(
    userId: string,
    type: UdhaarType,
    personName: string,
    amount: number,
    description: string
  ): Promise<UdhaarRecord> {
    try {
      const udhaar = new UdhaarEntry({
        userId,
        counterpartyName: personName.trim(),
        direction: type,
        amount: new Decimal(amount),
        currency: 'INR',
        description,
        date: new Date(),
        settled: false,
      })

      await udhaar.save()

      const record = this.formatUdhaarRecord(udhaar, personName.trim(), type)

      logger.info(`✅ Udhaar entry created: ${udhaar._id}`)
      return record
    } catch (error) {
      logger.error(`❌ Error adding udhaar: ${error}`)
      throw error
    }
  }

  /**
   * Settle an udhaar entry
   * @param userId - User ID settling the udhaar
   * @param udhaarId - Udhaar entry ID
   * @param settledAmount - Amount settled (optional, defaults to full amount)
   * @param method - Settlement method
   */
  static async settleUdhaar(
    userId: string,
    udhaarId: string,
    settledAmount?: number,
    method?: 'cash' | 'upi' | 'bank' | 'other'
  ): Promise<UdhaarRecord> {
    try {
      const udhaar = await UdhaarEntry.findById(udhaarId)

      if (!udhaar) {
        throw new Error('Udhaar entry not found')
      }

      if (udhaar.userId.toString() !== userId && udhaar.borrowFrom?.toString() !== userId && udhaar.lendTo?.toString() !== userId) {
        throw new Error('Unauthorized')
      }

      const finalAmount = settledAmount
        ? new Decimal(settledAmount)
        : udhaar.amount instanceof Decimal
          ? udhaar.amount
          : new Decimal(String(udhaar.amount))

      udhaar.settled = true
      udhaar.settledDate = new Date()
      udhaar.settledBy = userId as any
      udhaar.settledAmount = finalAmount
      if (method) udhaar.method = method as any

      await udhaar.save()

      const isOwner = udhaar.userId.toString() === userId
      const otherUserId = isOwner ? udhaar.borrowFrom || udhaar.lendTo : udhaar.userId
      const type: UdhaarType = isOwner
        ? udhaar.direction || (udhaar.lendTo ? 'owed' : 'owe')
        : udhaar.borrowFrom?.toString() === userId ? 'owed' : 'owe'
      const otherUser = udhaar.counterpartyName ? null : await User.findById(otherUserId)

      logger.info(`✅ Udhaar settled: ${udhaarId}`)
      return this.formatUdhaarRecord(udhaar, udhaar.counterpartyName || otherUser?.name || 'Unknown', type)
    } catch (error) {
      logger.error(`❌ Error settling udhaar: ${error}`)
      throw error
    }
  }

  /**
   * Get all udhaar entries for a user
   * @param userId - User ID
   * @param settled - Filter by settled status (optional)
   */
  static async getAllUdhaar(userId: string, settled?: boolean): Promise<UdhaarRecord[]> {
    try {
      const query: any = {
        $or: [{ userId }, { borrowFrom: userId }, { lendTo: userId }],
      }

      if (settled !== undefined) {
        query.settled = settled
      }

      const entries = await UdhaarEntry.find(query).sort({ date: -1 })

      const records: UdhaarRecord[] = []
      for (const entry of entries) {
        const isOwner = entry.userId.toString() === userId
        const otherUserId = isOwner ? entry.borrowFrom || entry.lendTo : entry.userId
        const type: UdhaarType = isOwner
          ? entry.direction || (entry.lendTo ? 'owed' : 'owe')
          : entry.borrowFrom?.toString() === userId ? 'owed' : 'owe'
        const otherUser = entry.counterpartyName ? null : await User.findById(otherUserId)

        records.push(this.formatUdhaarRecord(entry, entry.counterpartyName || otherUser?.name || 'Unknown', type))
      }

      logger.info(`✅ Udhaar entries retrieved for user: ${userId}`)
      return records
    } catch (error) {
      logger.error(`❌ Error getting udhaar entries: ${error}`)
      throw error
    }
  }

  static async deleteUdhaar(userId: string, udhaarId: string): Promise<boolean> {
    const deleted = await UdhaarEntry.findOneAndDelete({ _id: udhaarId, userId })
    return deleted !== null
  }

  /**
   * Get balance breakdown for a user
   * @param userId - User ID
   * @returns Breakdown of who owes and who is owed
   */
  static async getBalance(userId: string): Promise<BalanceBreakdown> {
    try {
      const entries = await UdhaarEntry.find({
        $or: [{ userId }, { borrowFrom: userId }, { lendTo: userId }],
        settled: false,
      })

      let totalOwed = new Decimal(0)
      let totalOwing = new Decimal(0)

      const byPersonMap: Record<
        string,
        {
          userId: string
          userName: string
          amount: number
          type: 'owe' | 'owed'
        }
      > = {}

      for (const entry of entries) {
        const amount = entry.amount instanceof Decimal ? entry.amount : new Decimal(String(entry.amount))
        const isOwner = entry.userId.toString() === userId
        const otherUserId = isOwner ? entry.borrowFrom || entry.lendTo : entry.userId
        const type: 'owe' | 'owed' = isOwner
          ? entry.direction || (entry.lendTo ? 'owed' : 'owe')
          : entry.borrowFrom?.toString() === userId ? 'owed' : 'owe'
        const otherUser = entry.counterpartyName ? null : await User.findById(otherUserId)
        const otherUserName = entry.counterpartyName || otherUser?.name || 'Unknown'
        const personKey = otherUserId?.toString() || `name:${otherUserName.toLowerCase()}`
        const key = `${personKey}:${type}`

        if (type === 'owed') totalOwed = totalOwed.plus(amount)
        else totalOwing = totalOwing.plus(amount)

        if (!byPersonMap[key]) {
          byPersonMap[key] = {
            userId: otherUserId?.toString() || '',
            userName: otherUserName,
            amount: 0,
            type,
          }
        }
        byPersonMap[key].amount += amount.toNumber()
      }

      const netBalance = totalOwed.minus(totalOwing).toNumber()

      logger.info(`✅ Balance retrieved for user: ${userId}`)

      return {
        totalOwed: totalOwed.toNumber(),
        totalOwing: totalOwing.toNumber(),
        netBalance,
        byPerson: Object.values(byPersonMap),
      }
    } catch (error) {
      logger.error(`❌ Error getting balance: ${error}`)
      throw error
    }
  }

  /**
   * Get pending udhaar transactions
   * @param userId - User ID
   */
  static async getPendingUdhaar(userId: string): Promise<UdhaarRecord[]> {
    return this.getAllUdhaar(userId, false)
  }

  /**
   * Get settled udhaar transactions
   * @param userId - User ID
   */
  static async getSettledUdhaar(userId: string): Promise<UdhaarRecord[]> {
    return this.getAllUdhaar(userId, true)
  }

  /**
   * Format udhaar entry for response
   */
  private static formatUdhaarRecord(entry: any, otherUserName: string, type: UdhaarType): UdhaarRecord {
    const otherUserId = entry.lendTo || entry.borrowFrom
    return {
      id: entry._id.toString(),
      type,
      otherUserId: otherUserId?.toString(),
      otherUserName,
      amount: entry.amount instanceof Decimal ? entry.amount.toNumber() : Number(entry.amount),
      description: entry.description,
      date: entry.date,
      settled: entry.settled,
      settledDate: entry.settledDate,
      method: entry.method,
      note: entry.note,
    }
  }
}
