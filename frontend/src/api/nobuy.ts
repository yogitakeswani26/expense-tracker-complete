import client from './client'

export const nobuyAPI = {
  addItem: async (name: string, price: number, category?: string) => {
    const response = await client.post('/nobuy', { name, price, category })
    return response.data
  },

  getItems: async () => {
    const response = await client.get('/nobuy')
    return response.data.items || []
  },

  updateDaysAvoided: async (id: string, daysAvoided: number) => {
    const response = await client.patch(`/nobuy/${id}`, { daysAvoided })
    return response.data
  },

  removeItem: async (id: string) => {
    const response = await client.delete(`/nobuy/${id}`)
    return response.data
  },

  getMoneySaved: async () => {
    const response = await client.get('/nobuy/stats')
    return response.data.stats
  },
}
