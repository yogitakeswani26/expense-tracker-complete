import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const goalsAPI = {
  async create(data: any) {
    const response = await fetch(`${API_BASE_URL}/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify(data),
    })
    return response.json()
  },
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/goals`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
  async addAmount(id: string, amount: number) {
    const response = await fetch(`${API_BASE_URL}/goals/${id}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ amount }),
    })
    return response.json()
  },
  async getProgress(id: string) {
    const response = await fetch(`${API_BASE_URL}/goals/${id}/progress`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
}
