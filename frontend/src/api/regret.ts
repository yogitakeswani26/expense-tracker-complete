import client from './client'

export const regretAPI = {
  async add(expenseId: string, amount: number, category: string, description: string, regretLevel: number, lessonsLearned?: string) {
    const response = await client.post('/regret', {
      expenseId: expenseId || undefined,
      amount,
      category,
      description,
      regretLevel,
      lessonsLearned,
    })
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
