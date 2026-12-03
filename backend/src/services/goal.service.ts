import { SavingsGoal } from '../models'
import Decimal from 'decimal.js'
import logger from '../utils/logger'

export class GoalService {
  static async createGoal(userId: string, data: any) {
    const goal = new SavingsGoal({
      familyId: data.familyId,
      userId,
      name: data.name,
      targetAmount: new Decimal(data.targetAmount),
      currentAmount: new Decimal(data.currentAmount || 0),
      targetDate: data.targetDate,
      category: data.category,
      priority: data.priority,
      color: data.color,
    })
    await goal.save()
    logger.info(`✅ Goal created: ${goal._id}`)
    return goal
  }

  static async getGoals(userId: string) {
    return await SavingsGoal.find({ userId, isActive: true }).sort({ priority: -1 })
  }

  static async addToGoal(userId: string, goalId: string, amount: number) {
    const goal = await SavingsGoal.findById(goalId)
    if (!goal || goal.userId.toString() !== userId) throw new Error('Not found')

    const stringValue = String(goal.currentAmount ?? '0')
    const current = new Decimal(stringValue)
    goal.currentAmount = current.plus(new Decimal(amount)) as any
    await goal.save()
    return goal
  }

  static async getGoalProgress(userId: string, goalId: string) {
    const goal = await SavingsGoal.findById(goalId)
    if (!goal) return null

    const target = typeof goal.targetAmount === 'object' ? new Decimal(String(goal.targetAmount)).toNumber() : Number(goal.targetAmount)
    const current = typeof goal.currentAmount === 'object' ? new Decimal(String(goal.currentAmount)).toNumber() : Number(goal.currentAmount)

    return {
      name: goal.name,
      target,
      current,
      remaining: Math.max(0, target - current),
      percentage: (current / target) * 100,
      daysRemaining: goal.targetDate ? Math.ceil((goal.targetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null,
    }
  }
}
