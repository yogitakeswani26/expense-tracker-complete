import client from './client'

export const diaryAPI = {
  async addEntry(title: string, content: string, mood?: string, amount?: number, category?: string) {
    const response = await client.post('/diary', { title, content, mood, amount, category })
    return response.data
  },

  async getEntries(days: number = 30) {
    const response = await client.get('/diary', { params: { days } })
    return response.data
  },

  async getTodayEntry() {
    const response = await client.get('/diary/today')
    return response.data
  },

  async updateEntry(id: string, title: string, content: string, mood?: string, category?: string) {
    const response = await client.patch(`/diary/${id}`, { title, content, mood, category })
    return response.data
  },

  async deleteEntry(id: string) {
    const response = await client.delete(`/diary/${id}`)
    return response.data
  },
}
