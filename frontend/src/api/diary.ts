import client from './client'

export const diaryAPI = {
  addEntry: async (title: string, content: string) => {
    const response = await client.post('/diary', { title, content, date: new Date().toISOString() })
    return response.data
  },

  getEntries: async (limit: number = 50) => {
    const response = await client.get('/diary', { params: { limit } })
    return response.data.entries || []
  },

  getTodayEntry: async () => {
    const response = await client.get('/diary/today')
    return response.data.entry
  },

  updateEntry: async (id: string, title: string, content: string) => {
    const response = await client.patch(`/diary/${id}`, { title, content })
    return response.data
  },

  deleteEntry: async (id: string) => {
    const response = await client.delete(`/diary/${id}`)
    return response.data
  },
}
