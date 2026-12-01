import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const subscriptionsAPI = {
  async create(data: any) {
    const response = await fetch(`${API_BASE_URL}/subscriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify(data),
    })
    return response.json()
  },

  async getAll() {
    const response = await fetch(`${API_BASE_URL}/subscriptions`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },

  async cancel(id: string) {
    const response = await fetch(`${API_BASE_URL}/subscriptions/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
}
