import { ExpenseStreak, Expense } from '../models'
import logger from '../utils/logger'

export interface StreakData {
  currentStreak: number
  longestStreak: number
  totalDaysTracked: number
  streakStartDate: Date
  streakEndDate?: Date
  lastEntryDate: Date
  isActive: boolean
}

export class StreakService {
  /**
   * Update streak based on a new expense being added
   * @param userId - User ID
   * @param addedExpense - Expense object that was just added
   * @returns Updated streak data
   */
  static async updateStreak(userId: string, addedExpense: any): Promise<StreakData> {
    try {
      let streak = await ExpenseStreak.findOne({ userId })

      if (!streak) {
        // Create new streak entry
        streak = new ExpenseStreak({
          userId,
          currentStreak: 1,
          longestStreak: 1,
          lastEntryDate: addedExpense.date,
          totalDaysTracked: 1,
          streakStartDate: addedExpense.date,
        })
        await streak.save()
        logger.info(`✅ New streak created for user: ${userId}`)
        return this.formatStreakData(streak)
      }

      const expenseDate = new Date(addedExpense.date)
      expenseDate.setHours(0, 0, 0, 0)

      const lastEntryDate = streak.lastEntryDate ? new Date(streak.lastEntryDate) : null
      if (lastEntryDate) {
        lastEntryDate.setHours(0, 0, 0, 0)
      }

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      // Check if expense was added today or yesterday
      const dayDifference = lastEntryDate ? Math.floor((expenseDate.getTime() - lastEntryDate.getTime()) / (1000 * 60 * 60 * 24)) : -1

      if (dayDifference === 1 || (dayDifference === 0 && !lastEntryDate)) {
        // Continue streak
        streak.currentStreak += 1
        streak.totalDaysTracked += 1

        if (streak.currentStreak > streak.longestStreak) {
          streak.longestStreak = streak.currentStreak
        }
      } else if (dayDifference > 1) {
        // Streak broken, restart
        streak.currentStreak = 1
        streak.streakStartDate = expenseDate
        streak.totalDaysTracked += 1
      }

      streak.lastEntryDate = expenseDate

      await streak.save()
      logger.info(`✅ Streak updated for user: ${userId}`)
      return this.formatStreakData(streak)
    } catch (error) {
      logger.error(`❌ Error updating streak: ${error}`)
      throw error
    }
  }

  /**
   * Get current streak data for a user
   * @param userId - User ID
   * @returns Current streak information
   */
  static async getStreak(userId: string): Promise<StreakData | null> {
    try {
      const streak = await ExpenseStreak.findOne({ userId })

      if (!streak) {
        return null
      }

      logger.info(`✅ Streak retrieved for user: ${userId}`)
      return this.formatStreakData(streak)
    } catch (error) {
      logger.error(`❌ Error getting streak: ${error}`)
      throw error
    }
  }

  /**
   * Reset streak for a user
   * @param userId - User ID
   */
  static async resetStreak(userId: string): Promise<StreakData> {
    try {
      let streak = await ExpenseStreak.findOne({ userId })

      if (!streak) {
        throw new Error('Streak not found')
      }

      streak.currentStreak = 0
      streak.lastEntryDate = null
      streak.streakEndDate = new Date()

      await streak.save()
      logger.info(`✅ Streak reset for user: ${userId}`)
      return this.formatStreakData(streak)
    } catch (error) {
      logger.error(`❌ Error resetting streak: ${error}`)
      throw error
    }
  }

  /**
   * Check if user is still in an active streak (added expense within last 24 hours)
   * @param userId - User ID
   * @returns Whether streak is active
   */
  static async isStreakActive(userId: string): Promise<boolean> {
    try {
      const streak = await ExpenseStreak.findOne({ userId })

      if (!streak || !streak.lastEntryDate) {
        return false
      }

      const now = new Date()
      const lastEntry = new Date(streak.lastEntryDate)
      const hoursDifference = (now.getTime() - lastEntry.getTime()) / (1000 * 60 * 60)

      return hoursDifference < 24
    } catch (error) {
      logger.error(`❌ Error checking if streak is active: ${error}`)
      throw error
    }
  }

  /**
   * Get streak progress
   * @param userId - User ID
   * @returns Streak progress information
   */
  static async getStreakProgress(userId: string): Promise<{
    streak: StreakData | null
    isActive: boolean
    nextMilestone: number
    hoursUntilStreakBroken: number
  }> {
    try {
      const streak = await this.getStreak(userId)
      const isActive = await this.isStreakActive(userId)

      if (!streak) {
        return {
          streak: null,
          isActive: false,
          nextMilestone: 7,
          hoursUntilStreakBroken: 24,
        }
      }

      const now = new Date()
      const lastEntry = streak.lastEntryDate ? new Date(streak.lastEntryDate) : new Date()
      const hoursUntilStreakBroken = 24 - ((now.getTime() - lastEntry.getTime()) / (1000 * 60 * 60) % 24)

      let nextMilestone = 7
      if (streak.currentStreak >= 7) nextMilestone = 14
      if (streak.currentStreak >= 14) nextMilestone = 30
      if (streak.currentStreak >= 30) nextMilestone = 60
      if (streak.currentStreak >= 60) nextMilestone = 90

      logger.info(`✅ Streak progress retrieved for user: ${userId}`)

      return {
        streak,
        isActive,
        nextMilestone,
        hoursUntilStreakBroken: Math.max(0, Math.ceil(hoursUntilStreakBroken)),
      }
    } catch (error) {
      logger.error(`❌ Error getting streak progress: ${error}`)
      throw error
    }
  }

  /**
   * Format streak data for response
   */
  private static formatStreakData(streak: any): StreakData {
    return {
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      totalDaysTracked: streak.totalDaysTracked,
      streakStartDate: streak.streakStartDate,
      streakEndDate: streak.streakEndDate,
      lastEntryDate: streak.lastEntryDate,
      isActive: streak.currentStreak > 0 && !streak.streakEndDate,
    }
  }

  /**
   * Get top streakers (leaderboard)
   * @param limit - Number of top streakers to return
   * @returns Top streaks
   */
  static async getTopStreaks(limit: number = 10): Promise<
    Array<{
      userId: string
      currentStreak: number
      longestStreak: number
      totalDaysTracked: number
    }>
  > {
    try {
      const topStreaks = await ExpenseStreak.find()
        .sort({ longestStreak: -1, currentStreak: -1 })
        .limit(limit)
        .select('userId currentStreak longestStreak totalDaysTracked')

      logger.info(`✅ Top streaks retrieved`)
      return topStreaks.map((s) => ({
        userId: s.userId.toString(),
        currentStreak: s.currentStreak,
        longestStreak: s.longestStreak,
        totalDaysTracked: s.totalDaysTracked,
      }))
    } catch (error) {
      logger.error(`❌ Error getting top streaks: ${error}`)
      throw error
    }
  }
}
