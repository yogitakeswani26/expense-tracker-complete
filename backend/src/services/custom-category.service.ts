import { CustomCategory, Expense } from '../models'
import logger from '../utils/logger'

export interface CustomCategoryData {
  id: string
  name: string
  icon: string
  color: string
  isActive: boolean
  parentCategory?: string
  description?: string
  usageCount: number
}

// Default categories
const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', icon: '🍔', color: '#FF6B6B', usageCount: 0 },
  { name: 'Transport', icon: '🚗', color: '#4ECDC4', usageCount: 0 },
  { name: 'Entertainment', icon: '🎬', color: '#FFE66D', usageCount: 0 },
  { name: 'Shopping', icon: '🛍️', color: '#FF69B4', usageCount: 0 },
  { name: 'Utilities', icon: '💡', color: '#95E1D3', usageCount: 0 },
  { name: 'Health & Fitness', icon: '💪', color: '#A8E6CF', usageCount: 0 },
  { name: 'Education', icon: '📚', color: '#7FB3D5', usageCount: 0 },
  { name: 'Travel', icon: '✈️', color: '#FFA07A', usageCount: 0 },
  { name: 'Personal Care', icon: '💄', color: '#DDA0DD', usageCount: 0 },
  { name: 'Groceries', icon: '🛒', color: '#90EE90', usageCount: 0 },
  { name: 'Bills & Subscriptions', icon: '📋', color: '#87CEEB', usageCount: 0 },
  { name: 'Others', icon: '📌', color: '#D3D3D3', usageCount: 0 },
]

export class CustomCategoryService {
  /**
   * Create a new custom category
   * @param userId - User ID
   * @param name - Category name
   * @param icon - Category icon (emoji or code)
   * @param color - Hex color code
   * @param parentCategory - Parent category (optional)
   * @param description - Category description (optional)
   */
  static async createCategory(
    userId: string,
    name: string,
    icon: string,
    color: string,
    parentCategory?: string,
    description?: string
  ): Promise<CustomCategoryData> {
    try {
      // Validate name uniqueness for user
      const existing = await CustomCategory.findOne({ userId, name })
      if (existing) {
        throw new Error('Category name already exists for this user')
      }

      // Validate color format
      if (!/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)) {
        throw new Error('Invalid color format. Use hex color (e.g., #FF0000)')
      }

      const category = new CustomCategory({
        userId,
        name,
        icon,
        color,
        isActive: true,
        parentCategory,
        description,
        usageCount: 0,
      })

      await category.save()
      logger.info(`✅ Custom category created: ${category._id}`)

      return this.formatCategoryData(category)
    } catch (error) {
      logger.error(`❌ Error creating custom category: ${error}`)
      throw error
    }
  }

  /**
   * Get all categories (default + custom) for a user
   * @param userId - User ID
   * @param includeInactive - Include inactive categories
   */
  static async getAllCategories(userId: string, includeInactive: boolean = false): Promise<CustomCategoryData[]> {
    try {
      // Get custom categories
      const query: any = { userId }
      if (!includeInactive) {
        query.isActive = true
      }

      const customCategories = await CustomCategory.find(query).sort({ usageCount: -1 })

      // Format response with both default and custom categories
      const categories: CustomCategoryData[] = []

      // Add default categories
      for (const defaultCat of DEFAULT_CATEGORIES) {
        categories.push({
          id: `default_${defaultCat.name.toLowerCase().replace(/\s+/g, '_')}`,
          name: defaultCat.name,
          icon: defaultCat.icon,
          color: defaultCat.color,
          isActive: true,
          usageCount: defaultCat.usageCount,
        })
      }

      // Add custom categories
      for (const customCat of customCategories) {
        categories.push(this.formatCategoryData(customCat))
      }

      logger.info(`✅ All categories retrieved for user: ${userId}`)
      return categories
    } catch (error) {
      logger.error(`❌ Error retrieving categories: ${error}`)
      throw error
    }
  }

  /**
   * Get custom categories only for a user
   * @param userId - User ID
   */
  static async getCustomCategories(userId: string): Promise<CustomCategoryData[]> {
    try {
      const categories = await CustomCategory.find({ userId, isActive: true }).sort({ usageCount: -1 })

      logger.info(`✅ Custom categories retrieved for user: ${userId}`)
      return categories.map((cat) => this.formatCategoryData(cat))
    } catch (error) {
      logger.error(`❌ Error retrieving custom categories: ${error}`)
      throw error
    }
  }

  /**
   * Update a custom category
   * @param userId - User ID
   * @param categoryId - Category ID
   * @param updates - Updates object
   */
  static async updateCategory(
    userId: string,
    categoryId: string,
    updates: Partial<{
      name: string
      icon: string
      color: string
      description: string
      parentCategory: string
    }>
  ): Promise<CustomCategoryData> {
    try {
      const category = await CustomCategory.findById(categoryId)

      if (!category || category.userId.toString() !== userId) {
        throw new Error('Category not found')
      }

      if (updates.name) category.name = updates.name
      if (updates.icon) category.icon = updates.icon
      if (updates.color) {
        if (!/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(updates.color)) {
          throw new Error('Invalid color format')
        }
        category.color = updates.color
      }
      if (updates.description !== undefined) category.description = updates.description
      if (updates.parentCategory !== undefined) category.parentCategory = updates.parentCategory

      await category.save()
      logger.info(`✅ Custom category updated: ${categoryId}`)

      return this.formatCategoryData(category)
    } catch (error) {
      logger.error(`❌ Error updating custom category: ${error}`)
      throw error
    }
  }

  /**
   * Delete a custom category
   * @param userId - User ID
   * @param categoryId - Category ID
   * @param mergeWithCategory - Category to merge expenses with
   */
  static async deleteCategory(userId: string, categoryId: string, mergeWithCategory?: string): Promise<void> {
    try {
      const category = await CustomCategory.findById(categoryId)

      if (!category || category.userId.toString() !== userId) {
        throw new Error('Category not found')
      }

      if (mergeWithCategory) {
        // Update all expenses with this category to the new category
        await Expense.updateMany(
          { createdBy: userId, category: category.name },
          { category: mergeWithCategory }
        )
      }

      await CustomCategory.deleteOne({ _id: categoryId })
      logger.info(`✅ Custom category deleted: ${categoryId}`)
    } catch (error) {
      logger.error(`❌ Error deleting custom category: ${error}`)
      throw error
    }
  }

  /**
   * Deactivate a custom category
   * @param userId - User ID
   * @param categoryId - Category ID
   */
  static async deactivateCategory(userId: string, categoryId: string): Promise<CustomCategoryData> {
    try {
      const category = await CustomCategory.findById(categoryId)

      if (!category || category.userId.toString() !== userId) {
        throw new Error('Category not found')
      }

      category.isActive = false
      await category.save()
      logger.info(`✅ Custom category deactivated: ${categoryId}`)

      return this.formatCategoryData(category)
    } catch (error) {
      logger.error(`❌ Error deactivating custom category: ${error}`)
      throw error
    }
  }

  /**
   * Activate a custom category
   * @param userId - User ID
   * @param categoryId - Category ID
   */
  static async activateCategory(userId: string, categoryId: string): Promise<CustomCategoryData> {
    try {
      const category = await CustomCategory.findById(categoryId)

      if (!category || category.userId.toString() !== userId) {
        throw new Error('Category not found')
      }

      category.isActive = true
      await category.save()
      logger.info(`✅ Custom category activated: ${categoryId}`)

      return this.formatCategoryData(category)
    } catch (error) {
      logger.error(`❌ Error activating custom category: ${error}`)
      throw error
    }
  }

  /**
   * Increment usage count for a category
   * @param categoryId - Category ID
   */
  static async incrementUsageCount(categoryId: string): Promise<void> {
    try {
      await CustomCategory.findByIdAndUpdate(categoryId, { $inc: { usageCount: 1 } })
    } catch (error) {
      logger.error(`❌ Error incrementing usage count: ${error}`)
    }
  }

  /**
   * Get category stats
   * @param userId - User ID
   */
  static async getCategoryStats(userId: string): Promise<
    Array<{
      name: string
      usageCount: number
      icon: string
      color: string
    }>
  > {
    try {
      const categories = await CustomCategory.find({ userId, isActive: true }).sort({ usageCount: -1 })

      logger.info(`✅ Category stats retrieved for user: ${userId}`)
      return categories.map((cat) => ({
        name: cat.name,
        usageCount: cat.usageCount,
        icon: cat.icon,
        color: cat.color,
      }))
    } catch (error) {
      logger.error(`❌ Error retrieving category stats: ${error}`)
      throw error
    }
  }

  /**
   * Format category data for response
   */
  private static formatCategoryData(category: any): CustomCategoryData {
    return {
      id: category._id.toString(),
      name: category.name,
      icon: category.icon,
      color: category.color,
      isActive: category.isActive,
      parentCategory: category.parentCategory,
      description: category.description,
      usageCount: category.usageCount,
    }
  }

  /**
   * Get default categories
   */
  static getDefaultCategories(): Array<{ name: string; icon: string; color: string }> {
    return DEFAULT_CATEGORIES
  }
}
