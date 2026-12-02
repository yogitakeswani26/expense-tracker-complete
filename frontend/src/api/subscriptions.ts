import client from './client'
import { useAuthStore } from '../store/authStore'

export const subscriptionsAPI = {
  async create(data: any) {
    const { familyId } = useAuthStore.getState()
    const response = await client.post('/subscriptions', { ...data, familyId })
    return response.data
  },

  async getAll() {
    const response = await client.get('/subscriptions')
    return response.data
  },

  async getMonthlyCost() {
    const response = await client.get('/subscriptions')
    return response.data.monthlyCost
  },

  async getYearlyCost() {
    const response = await client.get('/subscriptions')
    return response.data.yearlyCost
  },

  async cancel(id: string) {
    const response = await client.delete(`/subscriptions/${id}`)
    return response.data
  },
}
