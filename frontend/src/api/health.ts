import client from './client'

export const healthAPI = {
  getLatestScore: async () => {
    const response = await client.get('/health/latest')
    return response.data.score
  },

  getScoreHistory: async (days: number = 30) => {
    const response = await client.get('/health/history', { params: { days } })
    return response.data.history || []
  },

  getScoreBreakdown: async () => {
    const response = await client.get('/health/breakdown')
    return response.data.breakdown
  },

  getTips: async () => {
    const response = await client.get('/health/tips')
    return response.data.tips || []
  },
}
