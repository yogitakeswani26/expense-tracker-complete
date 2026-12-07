export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  familyId?: string
}

export interface Expense {
  id?: string
  _id?: string
  createdBy: string
  amount: number
  currency: string
  category: string
  subcategory?: string
  main_category?: string
  sub_category?: string
  description: string
  date: string
  tags?: string[]
  splits?: Array<{ userId: string; percentage: number }>
  isRecurring?: boolean
  recurringPattern?: string
  createdAt?: string
  updatedAt?: string
}

export interface Income {
  id: string
  _id?: string
  userId: string
  amount: number
  currency: string
  source: string
  date: string
  notes?: string
  isRecurring?: boolean
  recurringPattern?: string
  createdAt?: string
  updatedAt?: string
}

export interface Budget {
  id?: string
  _id?: string
  userId: string
  category: string
  limit: number
  period: 'weekly' | 'monthly' | 'yearly'
  alertThreshold: number
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface Settlement {
  id: string
  fromUser: { id: string; name: string; email: string }
  toUser: { id: string; name: string; email: string }
  amount: number
  status: 'pending' | 'settled' | 'rejected'
  method?: string
  note?: string
  createdAt?: string
  updatedAt?: string
}

export interface DashboardOverview {
  totalExpense: number
  totalIncome: number
  savings: number
  transactionCount: number
  categoryCount: number
  averageTransaction: number
  month: string
}

export interface CategoryAnalysis {
  [category: string]: {
    count: number
    total: number
    average: number
    latest: string
    percentage: number
  }
}

export interface BudgetStatus {
  budgetId: string
  category: string
  period: 'weekly' | 'monthly' | 'yearly'
  limit: number
  alertThreshold: number
  spent: number
  remaining: number
  percentage: number
  isExceeded: boolean
  alert: boolean
}

export interface AIInsight {
  type: 'warning' | 'success' | 'info'
  title: string
  message: string
  action: string
}
