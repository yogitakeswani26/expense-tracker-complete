import { z } from 'zod'
import { isValidMainCategory, isValidSubCategory, isValidIncomeSource } from '../constants/categories'

export const ObjectIdSchema = z.string().regex(/^[0-9a-f]{24}$/i, 'Invalid ID')

// AUTH
export const SignupSchema = z.object({
  email: z.string().trim().email('Invalid email format').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Z]/, 'Must have uppercase').regex(/[0-9]/, 'Must have number'),
  name: z.string().min(2, 'Name required'),
})

export const LoginSchema = z.object({
  email: z.string().trim().email('Invalid email format').toLowerCase(),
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
  familyId: ObjectIdSchema.optional(),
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

const DateFilterSchema = z.union([
  z.string().datetime(),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`)
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  }),
])

export const GetExpensesSchema = z.object({
  category: z.string().optional(),
  startDate: DateFilterSchema.optional(),
  endDate: DateFilterSchema.optional(),
  skip: z.coerce.number().int().nonnegative().default(0),
  limit: z.coerce.number().int().positive().max(500).default(50),
}).refine((data) => !data.startDate || !data.endDate || data.startDate <= data.endDate, {
  path: ['endDate'],
  message: 'End date must be on or after start date',
})

export const GetIncomeSchema = z.object({
  startDate: DateFilterSchema.optional(),
  endDate: DateFilterSchema.optional(),
  skip: z.coerce.number().int().nonnegative().default(0),
  limit: z.coerce.number().int().min(1).max(500).default(50),
}).refine((data) => !data.startDate || !data.endDate || data.startDate <= data.endDate, {
  path: ['endDate'],
  message: 'End date must be on or after start date',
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
  familyId: ObjectIdSchema,
  category: z.string().min(1, 'Category required'),
  limit: z.number().positive('Limit must be positive'),
  period: z.enum(['weekly', 'monthly', 'yearly']).default('monthly'),
  alertThreshold: z.number().min(0).max(100).default(80),
})

export const UpdateBudgetSchema = CreateBudgetSchema.partial()

export const CreateGoalSchema = z.object({
  familyId: ObjectIdSchema,
  name: z.string().trim().min(1).max(100),
  targetAmount: z.number().positive(),
  currentAmount: z.number().nonnegative().optional(),
  targetDate: z.string().datetime().optional(),
  category: z.string().trim().max(100).optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
})

export const AddToGoalSchema = z.object({
  amount: z.number().positive(),
})

export const StartChallengeSchema = z.object({
  type: z.enum(['no-spend', 'savings', 'budget-discipline']),
  duration: z.number().int().min(1).max(365),
})

export const CreateDiarySchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().trim().min(1).max(10000),
  mood: z.string().max(20).optional(),
  category: z.string().trim().max(100).optional(),
  amount: z.number().nonnegative().optional(),
})

export const UpdateDiarySchema = CreateDiarySchema.pick({
  title: true,
  content: true,
  mood: true,
  category: true,
}).partial().refine((data) => Object.keys(data).length > 0, 'At least one field is required')

export const CreateMoodEntrySchema = z.object({
  mood: z.number().int().min(1).max(10),
  notes: z.string().max(1000).optional(),
  amount: z.number().nonnegative().optional(),
  category: z.string().trim().max(100).optional(),
  date: z.string().datetime().optional(),
})

export const CreateRegretSchema = z.object({
  expenseId: ObjectIdSchema.optional(),
  amount: z.number().positive(),
  category: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(1000),
  regretLevel: z.number().int().min(1).max(5),
  lessonsLearned: z.string().trim().max(1000).optional(),
})

export const CreateNoBuyItemSchema = z.object({
  name: z.string().trim().min(1).max(100),
  price: z.number().positive(),
  category: z.string().trim().min(1).max(100),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  reason: z.string().trim().max(1000).optional(),
})

export const AnalyzeMoneyLeaksSchema = z.object({
  threshold: z.number().positive().default(500),
  limit: z.number().int().min(1).max(50).default(5),
})

export const CompareMonthsSchema = z.object({
  month1: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  month2: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
})

export const CreateCustomCategorySchema = z.object({
  name: z.string().trim().min(2).max(50),
  icon: z.string().trim().min(1).max(20),
  color: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/),
  parentCategory: z.string().trim().max(50).optional(),
  description: z.string().max(200).optional(),
})

export const UpdateCustomCategorySchema = CreateCustomCategorySchema.partial()
  .refine((data) => Object.keys(data).length > 0, 'At least one field is required')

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
  startDate: DateFilterSchema.optional(),
  endDate: DateFilterSchema.optional(),
  groupBy: z.enum(['day', 'week', 'month']).default('month'),
}).refine((data) => !data.startDate || !data.endDate || data.startDate <= data.endDate, {
  path: ['endDate'],
  message: 'End date must be on or after start date',
})

export const GetAnalyticsTrendSchema = z.object({
  months: z.coerce.number().int().min(1).max(24).default(6),
})

export const GetDiaryEntriesSchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
})

export const GetMoodTrendSchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
})

export const GetChallengeHistorySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

export const GetWeeklySummarySchema = z.object({
  week: z.coerce.number().int().min(-52).max(0).default(0),
})

export const GetCalendarMonthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be YYYY-MM')

export const GetSpendingLimitSchema = z.object({
  customLimit: z.coerce.number().positive().optional(),
})

export const CompareYearSchema = z.coerce.number().int().min(1900).max(2100)

// SETTLEMENTS
export const CreateSettlementSchema = z.object({
  familyId: ObjectIdSchema,
  fromUserId: ObjectIdSchema,
  toUserId: ObjectIdSchema,
  amount: z.number().positive('Amount must be positive'),
  method: z.enum(['cash', 'upi', 'bank', 'other']).optional(),
  note: z.string().optional(),
}).refine((data) => data.fromUserId !== data.toUserId, {
  path: ['toUserId'],
  message: 'Settlement participants must be different',
})

export const SettlePaymentSchema = z.object({
  method: z.enum(['cash', 'upi', 'bank', 'other']).optional(),
})

export const CreateUdhaarSchema = z.object({
  type: z.enum(['owe', 'owed']),
  personName: z.string().trim().min(1).max(100),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().trim().min(1).max(500),
})

export const SettleUdhaarSchema = z.object({
  settledAmount: z.number().positive().optional(),
  method: z.enum(['cash', 'upi', 'bank', 'other']).optional(),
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
export type GetIncomeInput = z.infer<typeof GetIncomeSchema>
export type CreateIncomeInput = z.infer<typeof CreateIncomeSchema>
export type UpdateIncomeInput = z.infer<typeof UpdateIncomeSchema>
export type CreateBudgetInput = z.infer<typeof CreateBudgetSchema>
export type UpdateBudgetInput = z.infer<typeof UpdateBudgetSchema>
export type CreateSubscriptionInput = z.infer<typeof CreateSubscriptionSchema>
export type UpdateSubscriptionInput = z.infer<typeof UpdateSubscriptionSchema>
export type CreateGoalInput = z.infer<typeof CreateGoalSchema>
export type StartChallengeInput = z.infer<typeof StartChallengeSchema>
export type CreateDiaryInput = z.infer<typeof CreateDiarySchema>
export type UpdateDiaryInput = z.infer<typeof UpdateDiarySchema>
export type CreateMoodEntryInput = z.infer<typeof CreateMoodEntrySchema>
export type CreateRegretInput = z.infer<typeof CreateRegretSchema>
export type CreateNoBuyItemInput = z.infer<typeof CreateNoBuyItemSchema>
export type CreateCustomCategoryInput = z.infer<typeof CreateCustomCategorySchema>
export type UpdateCustomCategoryInput = z.infer<typeof UpdateCustomCategorySchema>
export type GetAnalyticsInput = z.infer<typeof GetAnalyticsSchema>
export type CreateSettlementInput = z.infer<typeof CreateSettlementSchema>
export type GetCategoryAnalysisInput = z.infer<typeof GetCategoryAnalysisSchema>
