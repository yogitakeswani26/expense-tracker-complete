import client from './client'

export const regretAPI = {
  async add(expenseId: string, amount: number, category: string, description: string, regretLevel: number) {
    const response = await client.post('/regret', { expenseId, amount, category, description, regretLevel })
    return response.data
  },

  async getAll() {
    const response = await client.get('/regret')
    return response.data
  },

  async getStats() {
    const response = await client.get('/regret/stats')
    return response.data
  },
}
