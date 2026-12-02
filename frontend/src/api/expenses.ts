import client from './client'
import type { Expense } from '../types'
import { useAuthStore } from '../store/authStore'

export const expensesAPI = {
  getAll: async (): Promise<Expense[]> => {
    const response = await client.get('/expenses')
    return response.data.expenses || []
  },

  create: async (expense: Partial<Expense>) => {
    const { familyId } = useAuthStore.getState()
    const response = await client.post('/expenses', { ...expense, familyId })
    return response.data
  },

  update: async (id: string, expense: Partial<Expense>) => {
    const { familyId } = useAuthStore.getState()
    const response = await client.patch(`/expenses/${id}`, { ...expense, familyId })
    return response.data
  },

  delete: async (id: string) => {
    const response = await client.delete(`/expenses/${id}`)
    return response.data
  },

  getAnalytics: async (month?: number) => {
    const response = await client.get('/expenses/analytics/summary', {
      params: { month }
    })
    return response.data.analytics
  },
}
