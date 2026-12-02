import client from './client'
import { useAuthStore } from '../store/authStore'

export const challengesAPI = {
  async start(type: string, duration: number) {
    const { familyId } = useAuthStore.getState()
    const response = await client.post('/challenges/start', { type, duration, familyId })
    return response.data
  },

  async getActive() {
    const response = await client.get('/challenges/active')
    return response.data
  },

  async getStats() {
    const response = await client.get('/challenges/stats')
    return response.data
  },

  async getHistory(limit = 10) {
    const response = await client.get('/challenges/history', { params: { limit } })
    return response.data
  },

  async getLeaderboard(type?: string) {
    const params = type ? { type } : {}
    const response = await client.get('/challenges/leaderboard', { params })
    return response.data
  },

  async getStreak() {
    const response = await client.get('/challenges/streak')
    return response.data
  },

  async updateChallengeDays(id: string) {
    const response = await client.post(`/challenges/${id}/update`)
    return response.data
  },
}
