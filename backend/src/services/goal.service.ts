import { SavingsGoalModel } from '../models'
import Decimal from 'decimal.js'
import logger from '../utils/logger'

export class GoalService {
  static async createGoal(userId: string, data: any) {
    const goal = new SavingsGoalModel({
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
    return await SavingsGoalModel.find({ userId, isActive: true }).sort({ priority: -1 })
  }

  static async addToGoal(userId: string, goalId: string, amount: number) {
    const goal = await SavingsGoalModel.findById(goalId)
    if (!goal || goal.userId.toString() !== userId) throw new Error('Not found')

    const current = goal.currentAmount instanceof Decimal ? goal.currentAmount : new Decimal(String(goal.currentAmount))
    goal.currentAmount = current.plus(new Decimal(amount)) as any
    await goal.save()
    return goal
  }

  static async getGoalProgress(userId: string, goalId: string) {
    const goal = await SavingsGoalModel.findById(goalId)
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
