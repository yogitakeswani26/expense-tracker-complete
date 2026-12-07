import { Family, SavingsGoal } from '../models'
import Decimal from 'decimal.js'
import logger from '../utils/logger'
import { AppError } from '../middleware/errorHandler'
import { CreateGoalInput } from '../validators/schemas'

export class GoalService {
  static async createGoal(userId: string, data: CreateGoalInput) {
    const family = await Family.findOne({ _id: data.familyId, 'members.userId': userId })
    if (!family) throw new AppError('Family not found', 404)

    const goal = new SavingsGoal({
      familyId: data.familyId,
      userId,
      name: data.name,
      targetAmount: new Decimal(data.targetAmount),
      currentAmount: new Decimal(data.currentAmount || 0),
      targetDate: data.targetDate,
      category: data.category,
      priority: data.priority,
    })
    await goal.save()
    logger.info(`✅ Goal created: ${goal._id}`)
    return goal
  }

  static async getGoals(userId: string) {
    return await SavingsGoal.find({ userId, isActive: true }).sort({ priority: -1 })
  }

  static async deleteGoal(userId: string, goalId: string) {
    const goal = await SavingsGoal.findOneAndDelete({ _id: goalId, userId })
    if (!goal) throw new AppError('Not found', 404)
  }

  static async addToGoal(userId: string, goalId: string, amount: number) {
    const goal = await SavingsGoal.findOne({ _id: goalId, userId })
    if (!goal) throw new AppError('Not found', 404)

    const stringValue = String(goal.currentAmount ?? '0')
    const current = new Decimal(stringValue)
    goal.currentAmount = current.plus(new Decimal(amount)) as any
    await goal.save()
    return goal
  }

  static async getGoalProgress(userId: string, goalId: string) {
    const goal = await SavingsGoal.findOne({ _id: goalId, userId })
    if (!goal) throw new AppError('Not found', 404)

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
