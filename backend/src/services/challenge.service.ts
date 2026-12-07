import { Challenge } from '../models'
import logger from '../utils/logger'
import { AppError } from '../middleware/errorHandler'
import { StartChallengeInput } from '../validators/schemas'

export class ChallengeService {
  static async startChallenge(userId: string, type: StartChallengeInput['type'], duration: number) {
    const startDate = new Date()
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + duration)

    const challenge = new Challenge({
      userId,
      type,
      duration,
      startDate,
      endDate,
      daysCompleted: 0,
      isActive: true,
    })
    await challenge.save()
    logger.info(`✅ Challenge started: ${challenge._id}`)
    return challenge
  }

  static async getActiveChallenge(userId: string) {
    return await Challenge.findOne({ userId, isActive: true })
  }

  static async updateChallengeDays(userId: string, challengeId: string) {
    const challenge = await Challenge.findOne({ _id: challengeId, userId })
    if (!challenge) throw new AppError('Not found', 404)

    if (new Date() > challenge.endDate) {
      challenge.isActive = false
      await challenge.save()
      return { completed: true, challenge }
    }

    const daysElapsed = Math.floor((new Date().getTime() - challenge.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
    challenge.daysCompleted = Math.min(daysElapsed, challenge.duration)
    await challenge.save()

    return {
      completed: challenge.daysCompleted === challenge.duration,
      daysCompleted: challenge.daysCompleted,
      daysRemaining: challenge.duration - challenge.daysCompleted,
    }
  }

  static async getChallengeStats(userId: string) {
    const completed = await Challenge.countDocuments({ userId, isActive: false })
    const active = await Challenge.findOne({ userId, isActive: true })

    // Calculate total points and win rate
    const allChallenges = await Challenge.find({ userId })
    const totalPoints = allChallenges.reduce((sum, c) => sum + (c.daysCompleted * 10), 0)
    const completedCount = allChallenges.filter(c => !c.isActive).length
    const winRate = allChallenges.length > 0 ? Math.round((completedCount / allChallenges.length) * 100) : 0

    return {
      completed,
      activeChallenge: active,
      totalPoints,
      winRate
    }
  }

  static async getChallengeHistory(userId: string, limit: number = 10) {
    return await Challenge.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
  }

  static async getUserStreak(userId: string) {
    const user = await Challenge.find({ userId }).sort({ endDate: -1 })

    if (user.length === 0) return 0

    let streak = 0
    const today = new Date()

    for (const challenge of user) {
      const endDate = new Date(challenge.endDate)
      const daysDiff = Math.floor((today.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24))

      if (daysDiff <= 1) {
        streak += challenge.daysCompleted
      } else {
        break
      }
    }

    return streak
  }

  static async getLeaderboard(type?: string) {
    const filter = type ? { type } : {}

    const leaderboard = await Challenge.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$userId',
          challengesCompleted: {
            $sum: {
              $cond: [{ $eq: ['$isActive', false] }, 1, 0]
            }
          },
          totalDaysCompleted: { $sum: '$daysCompleted' },
          totalPoints: {
            $sum: {
              $multiply: ['$daysCompleted', 10]
            }
          }
        }
      },
      { $sort: { totalPoints: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      {
        $unwind: {
          path: '$userDetails',
          preserveNullAndEmptyArrays: true
        }
      }
    ])

    return leaderboard.map((entry: any) => ({
      userId: entry._id,
      userName: entry.userDetails?.name || 'Anonymous',
      avatar: entry.userDetails?.avatar,
      challengesCompleted: entry.challengesCompleted,
      totalPoints: entry.totalPoints,
      totalDaysCompleted: entry.totalDaysCompleted,
      currentStreak: entry.totalDaysCompleted
    }))
  }
}
