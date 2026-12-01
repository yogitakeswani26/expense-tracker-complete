import { z } from 'zod'

// AUTH SCHEMAS
export const SignupSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
})

export const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password required'),
})

// EXPENSE SCHEMAS
export const CreateExpenseSchema = z.object({
  amount: z.number().positive('Amount must be positive').multipleOf(0.01, 'Invalid amount precision'),
  category: z.enum(['food', 'transport', 'utilities', 'entertainment', 'shopping', 'other']),
  description: z.string().min(1, 'Description required').max(500, 'Description too long'),
  date: z.string().datetime().optional(),
  familyId: z.string().optional(),
})

export const UpdateExpenseSchema = CreateExpenseSchema.partial()

// BUDGET SCHEMAS
export const CreateBudgetSchema = z.object({
  category: z.string().min(1, 'Category required'),
  limit: z.number().positive('Limit must be positive'),
  period: z.enum(['daily', 'weekly', 'monthly', 'yearly']).default('monthly'),
})

// TYPES
export type SignupInput = z.infer<typeof SignupSchema>
export type LoginInput = z.infer<typeof LoginSchema>
export type CreateExpenseInput = z.infer<typeof CreateExpenseSchema>
export type CreateBudgetInput = z.infer<typeof CreateBudgetSchema>
