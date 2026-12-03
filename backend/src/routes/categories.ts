import { Router } from 'express'
import { CustomCategoryService } from '../services/custom-category.service'
import { asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticateToken)

// CREATE CUSTOM CATEGORY
router.post('/custom', asyncHandler(async (req: AuthRequest, res) => {
  const { name, icon, color, parentCategory, description } = req.body
  const category = await CustomCategoryService.createCategory(req.userId!, name, icon, color, parentCategory, description)
  res.status(201).json({ success: true, category })
}))

// GET ALL CUSTOM CATEGORIES
router.get('/custom', asyncHandler(async (req: AuthRequest, res) => {
  const categories = await CustomCategoryService.getCustomCategories(req.userId!)
  res.json({ success: true, categories })
}))

// UPDATE CUSTOM CATEGORY
router.put('/custom/:id', asyncHandler(async (req: AuthRequest, res) => {
  const category = await CustomCategoryService.updateCategory(req.userId!, req.params.id, req.body)
  res.json({ success: true, category })
}))

// DELETE CUSTOM CATEGORY
router.delete('/custom/:id', asyncHandler(async (req: AuthRequest, res) => {
  await CustomCategoryService.deleteCategory(req.userId!, req.params.id)
  res.json({ success: true })
}))

export default router
