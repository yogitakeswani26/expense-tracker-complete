import client from './client'
import type { Expense } from '../types'
import { useAuthStore } from '../store/authStore'

export const expensesAPI = {
  getAll: async (): Promise<Expense[]> => {
    const response = await client.get('/expenses')
    return response.data.expenses || []
  },

  getByDateRange: async (startDate: string, endDate: string): Promise<Expense[]> => {
    const pageSize = 500
    const expenses: Expense[] = []

    for (let skip = 0; ; skip += pageSize) {
      const response = await client.get('/expenses', {
        params: { startDate, endDate, skip, limit: pageSize },
      })
      const page = response.data.expenses
      if (!Array.isArray(page)) throw new Error('Invalid expenses response')
      expenses.push(...page)
      if (page.length < pageSize) return expenses
    }
  },

  create: async (expense: Partial<Expense>) => {
    const { familyId } = useAuthStore.getState()
    const payload = familyId ? { ...expense, familyId } : expense
    const response = await client.post('/expenses', payload)
    return response.data
  },

  update: async (id: string, expense: Partial<Expense>) => {
    const { familyId } = useAuthStore.getState()
    const payload = familyId ? { ...expense, familyId } : expense
    const response = await client.patch(`/expenses/${id}`, payload)
    return response.data
  },

  delete: async (id: string) => {
    const response = await client.delete(`/expenses/${id}`)
    return response.data
  },

  getAnalytics: async (month?: number) => {
    const now = new Date()
    const selectedMonth = month ?? now.getMonth() + 1
    if (!Number.isInteger(selectedMonth) || selectedMonth < 1 || selectedMonth > 12) {
      throw new RangeError('Month must be between 1 and 12')
    }

    const startDate = new Date(now.getFullYear(), selectedMonth - 1, 1)
    const endDate = new Date(now.getFullYear(), selectedMonth, 0, 23, 59, 59, 999)
    const response = await client.get('/analytics/summary', {
      params: { startDate: startDate.toISOString(), endDate: endDate.toISOString() }
    })
    return response.data.summary
  },
}
