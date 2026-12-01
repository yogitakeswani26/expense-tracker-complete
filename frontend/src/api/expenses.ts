import client from './client'
import type { Expense } from '../types'

export const expensesAPI = {
  getAll: async (): Promise<Expense[]> => {
    const response = await client.get('/v1/expenses')
    return response.data.expenses || []
  },

  create: async (expense: Partial<Expense>) => {
    const response = await client.post('/v1/expenses', expense)
    return response.data
  },

  update: async (id: string, expense: Partial<Expense>) => {
    const response = await client.patch(`/v1/expenses/${id}`, expense)
    return response.data
  },

  delete: async (id: string) => {
    const response = await client.delete(`/v1/expenses/${id}`)
    return response.data
  },

  getAnalytics: async (month?: number) => {
    const response = await client.get('/v1/expenses/analytics/summary', {
      params: { month }
    })
    return response.data.analytics
  },
}
