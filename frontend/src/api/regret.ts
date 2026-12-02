import client from './client'

export const regretAPI = {
  addRegret: async (description: string, amount: number, category: string, lesson?: string) => {
    const response = await client.post('/regret', { description, amount, category, lesson, date: new Date().toISOString() })
    return response.data
  },

  getRegrets: async (limit: number = 50) => {
    const response = await client.get('/regret', { params: { limit } })
    return response.data.regrets || []
  },

  getStats: async () => {
    const response = await client.get('/regret/stats')
    return response.data.stats
  },

  updateLesson: async (id: string, lesson: string) => {
    const response = await client.patch(`/regret/${id}`, { lesson })
    return response.data
  },

  deleteRegret: async (id: string) => {
    const response = await client.delete(`/regret/${id}`)
    return response.data
  },
}
