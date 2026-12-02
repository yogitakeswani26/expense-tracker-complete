import client from './client'

export const moodAPI = {
  addEntry: async (mood: number, notes?: string) => {
    const response = await client.post('/mood', { mood, notes, date: new Date().toISOString() })
    return response.data
  },

  getEntries: async (monthsBack: number = 1) => {
    const response = await client.get('/mood', { params: { monthsBack } })
    return response.data.entries || []
  },

  getStats: async () => {
    const response = await client.get('/mood/stats')
    return response.data.stats
  },

  getTrend: async (days: number = 30) => {
    const response = await client.get('/mood/trend', { params: { days } })
    return response.data.trend
  },
}
