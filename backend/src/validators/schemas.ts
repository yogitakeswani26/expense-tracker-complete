import { z } from 'zod'
import { isValidMainCategory, isValidSubCategory, isValidIncomeSource } from '../constants/categories'

// AUTH
export const SignupSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Z]/, 'Must have uppercase').regex(/[0-9]/, 'Must have number'),
  name: z.string().min(2, 'Name required'),
})

export const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password required'),
})

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token required'),
})

export const UpdateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  age: z.number().int().min(13).max(120).optional(),
  phone: z.string().regex(/^[0-9]{10}$/).optional(),
  occupation: z.string().min(1).optional(),
  monthlyIncome: z.number().nonnegative().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  avatar: z.string().url().optional(),
})

// EXPENSES
const expenseBaseSchema = z.object({
  amount: z.number().positive('Amount must be positive').multipleOf(0.01, 'Invalid precision'),
  category: z.string().min(1, 'Category required').optional(), // Legacy field (optional for new API)
  main_category: z.string().min(1, 'Main category required').optional(), // New field (optional if using legacy)
  sub_category: z.string().min(1, 'Sub category required').optional(), // New field (optional if using legacy)
  description: z.string().min(1, 'Description required').max(500, 'Too long'),
  date: z.string().datetime().optional(),
  tags: z.array(z.string()).optional(),
  splits: z.array(z.object({
    userId: z.string(),
    percentage: z.number().min(0).max(100),
  })).optional(),
  isRecurring: z.boolean().default(false),
  recurringPattern: z.enum(['daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly']).optional(),
})

export const CreateExpenseSchema = expenseBaseSchema.refine(
  (data) => data.category || (data.main_category && data.sub_category),
  'Either legacy category or both main_category and sub_category required'
).superRefine((data, ctx) => {
  if (data.main_category && data.sub_category) {
    if (!isValidMainCategory(data.main_category)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['main_category'],
        message: 'Invalid main category'
      });
    }
    if (!isValidSubCategory(data.main_category, data.sub_category)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sub_category'],
        message: 'Invalid sub category for selected main category'
      });
    }
  }
})

export const UpdateExpenseSchema = expenseBaseSchema.partial()

export const GetExpensesSchema = z.object({
  category: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  skip: z.number().int().nonnegative().default(0),
  limit: z.number().int().positive().default(50),
})

// INCOME
const incomeBaseSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  source: z.string().min(1, 'Source required').optional(), // Legacy field (optional for new API)
  income_source: z.enum(['Salary', 'Business', 'Investments', 'Other']).optional(), // New field (optional if using legacy)
  date: z.string().datetime().optional(),
  notes: z.string().optional(),
  isRecurring: z.boolean().default(false),
  recurringPattern: z.enum(['weekly', 'biweekly', 'monthly', 'quarterly', 'yearly']).optional(),
})

export const CreateIncomeSchema = incomeBaseSchema.refine(
  (data) => data.source || data.income_source,
  'Either legacy source or new income_source required'
).superRefine((data, ctx) => {
  // Additional validation if needed
})

export const UpdateIncomeSchema = incomeBaseSchema.partial()

// BUDGETS
export const CreateBudgetSchema = z.object({
  category: z.string().min(1, 'Category required'),
  limit: z.number().positive('Limit must be positive'),
  period: z.enum(['weekly', 'monthly', 'yearly']).default('monthly'),
  alertThreshold: z.number().min(0).max(100).default(80),
})

export const UpdateBudgetSchema = CreateBudgetSchema.partial()

export const CreateSubscriptionSchema = z.object({
  name: z.string().trim().min(1).max(100),
  amount: z.number().positive(),
  category: z.string().trim().min(1).max(50),
  frequency: z.enum(['weekly', 'monthly', 'yearly']).default('monthly'),
  nextBillingDate: z.string().datetime().optional(),
  notes: z.string().max(500).optional(),
})

export const UpdateSubscriptionSchema = CreateSubscriptionSchema.partial()

// ANALYTICS
export const GetAnalyticsSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  groupBy: z.enum(['day', 'week', 'month']).default('month'),
})

// SETTLEMENTS
export const CreateSettlementSchema = z.object({
  fromUserId: z.string(),
  toUserId: z.string(),
  amount: z.number().positive('Amount must be positive'),
  method: z.enum(['cash', 'upi', 'bank', 'other']).optional(),
  note: z.string().optional(),
})

// CATEGORY ANALYSIS
export const GetCategoryAnalysisSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  groupBy: z.enum(['main_category', 'sub_category', 'day', 'week', 'month']).default('main_category'),
  mainCategory: z.string().optional().refine((value) => !value || isValidMainCategory(value), 'Invalid main category'),
})

// TYPES
export type SignupInput = z.infer<typeof SignupSchema>
export type LoginInput = z.infer<typeof LoginSchema>
export type CreateExpenseInput = z.infer<typeof CreateExpenseSchema>
export type UpdateExpenseInput = z.infer<typeof UpdateExpenseSchema>
export type GetExpensesInput = z.infer<typeof GetExpensesSchema>
export type CreateIncomeInput = z.infer<typeof CreateIncomeSchema>
export type UpdateIncomeInput = z.infer<typeof UpdateIncomeSchema>
export type CreateBudgetInput = z.infer<typeof CreateBudgetSchema>
export type UpdateBudgetInput = z.infer<typeof UpdateBudgetSchema>
export type CreateSubscriptionInput = z.infer<typeof CreateSubscriptionSchema>
export type UpdateSubscriptionInput = z.infer<typeof UpdateSubscriptionSchema>
export type GetAnalyticsInput = z.infer<typeof GetAnalyticsSchema>
export type CreateSettlementInput = z.infer<typeof CreateSettlementSchema>
export type GetCategoryAnalysisInput = z.infer<typeof GetCategoryAnalysisSchema>
