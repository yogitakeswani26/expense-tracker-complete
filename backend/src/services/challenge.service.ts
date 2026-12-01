import { Challenge } from '../models'
import logger from '../utils/logger'

export class ChallengeService {
  static async startChallenge(userId: string, type: string, duration: number) {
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
    const challenge = await Challenge.findById(challengeId)
    if (!challenge) throw new Error('Not found')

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
    return { completed, activeChallenge: active }
  }
}
