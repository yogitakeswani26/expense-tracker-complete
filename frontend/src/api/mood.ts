import client from './client'

export const moodAPI = {
  async addEntry(mood: number, notes?: string) {
    const response = await client.post('/mood', { mood, notes, date: new Date().toISOString() })
    return response.data
  },

  async getStats() {
    const response = await client.get('/mood/stats')
    return response.data
  },

  async getTrend(days: number = 30) {
    const response = await client.get('/mood/trend', { params: { days } })
    return response.data
  },
}
