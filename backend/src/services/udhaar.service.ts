import { UdhaarEntry, User } from '../models'
import logger from '../utils/logger'
import Decimal from 'decimal.js'

export type UdhaarType = 'borrowed' | 'lent'

export interface UdhaarRecord {
  id: string
  type: UdhaarType
  otherUserId: string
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
   * @param type - Type of udhaar (borrowed/lent)
   * @param otherUserId - ID of the other person
   * @param amount - Amount
   * @param description - Description
   */
  static async addUdhaar(
    userId: string,
    type: UdhaarType,
    otherUserId: string,
    amount: number,
    description: string
  ): Promise<UdhaarRecord> {
    try {
      const borrowFrom = type === 'borrowed' ? otherUserId : undefined
      const lendTo = type === 'lent' ? otherUserId : undefined

      const udhaar = new UdhaarEntry({
        userId,
        borrowFrom,
        lendTo,
        amount: new Decimal(amount),
        currency: 'INR',
        description,
        date: new Date(),
        settled: false,
      })

      await udhaar.save()

      const otherUser = await User.findById(otherUserId)
      const record = this.formatUdhaarRecord(udhaar, otherUser?.name || 'Unknown', type)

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
    method?: string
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

      const type = udhaar.lendTo ? 'lent' : 'borrowed'
      const otherUserId = udhaar.lendTo || udhaar.borrowFrom
      const otherUser = await User.findById(otherUserId)

      logger.info(`✅ Udhaar settled: ${udhaarId}`)
      return this.formatUdhaarRecord(udhaar, otherUser?.name || 'Unknown', type)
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

      const records = []
      for (const entry of entries) {
        const otherUserId = entry.userId.toString() === userId ? entry.borrowFrom || entry.lendTo : entry.userId
        const otherUser = await User.findById(otherUserId)
        const type = entry.lendTo?.toString() === userId ? 'borrowed' : entry.userId.toString() === userId ? 'lent' : 'borrowed'

        records.push(this.formatUdhaarRecord(entry, otherUser?.name || 'Unknown', type))
      }

      logger.info(`✅ Udhaar entries retrieved for user: ${userId}`)
      return records
    } catch (error) {
      logger.error(`❌ Error getting udhaar entries: ${error}`)
      throw error
    }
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

        // User is the recorder
        if (entry.userId.toString() === userId) {
          if (entry.lendTo) {
            // User lent to someone
            totalOwed = totalOwed.plus(amount)
            const otherUserId = entry.lendTo.toString()
            if (!byPersonMap[otherUserId]) {
              const otherUser = await User.findById(otherUserId)
              byPersonMap[otherUserId] = {
                userId: otherUserId,
                userName: otherUser?.name || 'Unknown',
                amount: 0,
                type: 'owed',
              }
            }
            byPersonMap[otherUserId].amount += amount.toNumber()
          } else if (entry.borrowFrom) {
            // User borrowed from someone
            totalOwing = totalOwing.plus(amount)
            const otherUserId = entry.borrowFrom.toString()
            if (!byPersonMap[otherUserId]) {
              const otherUser = await User.findById(otherUserId)
              byPersonMap[otherUserId] = {
                userId: otherUserId,
                userName: otherUser?.name || 'Unknown',
                amount: 0,
                type: 'owe',
              }
            }
            byPersonMap[otherUserId].amount += amount.toNumber()
          }
        } else {
          // User is mentioned as borrowFrom or lendTo
          if (entry.borrowFrom?.toString() === userId) {
            // Someone borrowed from user
            totalOwed = totalOwed.plus(amount)
            const otherUserId = entry.userId.toString()
            if (!byPersonMap[otherUserId]) {
              const otherUser = await User.findById(otherUserId)
              byPersonMap[otherUserId] = {
                userId: otherUserId,
                userName: otherUser?.name || 'Unknown',
                amount: 0,
                type: 'owed',
              }
            }
            byPersonMap[otherUserId].amount += amount.toNumber()
          } else if (entry.lendTo?.toString() === userId) {
            // User borrowed from someone
            totalOwing = totalOwing.plus(amount)
            const otherUserId = entry.userId.toString()
            if (!byPersonMap[otherUserId]) {
              const otherUser = await User.findById(otherUserId)
              byPersonMap[otherUserId] = {
                userId: otherUserId,
                userName: otherUser?.name || 'Unknown',
                amount: 0,
                type: 'owe',
              }
            }
            byPersonMap[otherUserId].amount += amount.toNumber()
          }
        }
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
    if (!otherUserId) {
      throw new Error('Invalid udhaar entry: neither lendTo nor borrowFrom is set')
    }

    return {
      id: entry._id.toString(),
      type,
      otherUserId: otherUserId.toString(),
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
