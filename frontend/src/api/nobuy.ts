import client from './client'

export const nobuyAPI = {
  async add(name: string, price: number, category?: string, priority?: string) {
    const response = await client.post('/nobuy', { name, price, category, priority })
    return response.data
  },

  async getAll() {
    const response = await client.get('/nobuy')
    return response.data
  },

  async remove(id: string) {
    const response = await client.delete(`/nobuy/${id}`)
    return response.data
  },
}
