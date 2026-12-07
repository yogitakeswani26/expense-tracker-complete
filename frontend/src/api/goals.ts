import client from './client'
import { useAuthStore } from '../store/authStore'

export const goalsAPI = {
  async create(data: any) {
    const { familyId } = useAuthStore.getState()
    const response = await client.post('/goals', { ...data, familyId })
    return response.data
  },

  async getAll() {
    const response = await client.get('/goals')
    return response.data
  },

  async delete(id: string) {
    const response = await client.delete(`/goals/${id}`)
    return response.data
  },

  async addAmount(id: string, amount: number) {
    const response = await client.post(`/goals/${id}/add`, { amount })
    return response.data
  },

  async getProgress(id: string) {
    const response = await client.get(`/goals/${id}/progress`)
    return response.data
  },
}
