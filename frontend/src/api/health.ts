import client from './client'

export const healthAPI = {
  async calculate() {
    const response = await client.post('/health/calculate')
    return response.data
  },

  async getLatest() {
    const response = await client.get('/health/latest')
    return response.data
  },

  async getHistory() {
    const response = await client.get('/health/history')
    return response.data
  },
}
