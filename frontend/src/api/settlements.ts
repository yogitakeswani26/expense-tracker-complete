import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'
import { useAuthStore } from '../store/authStore'

export const settlementsAPI = {
  async create(data: any) {
    const { familyId } = useAuthStore.getState()
    const response = await fetch(`${API_BASE_URL}/settlements`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ ...data, familyId }),
    })
    if (!response.ok) throw new Error('Failed to create settlement')
    return response.json()
  },

  async getPending() {
    const response = await fetch(`${API_BASE_URL}/settlements/pending`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch pending')
    return response.json()
  },

  async getAll() {
    const response = await fetch(`${API_BASE_URL}/settlements`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch settlements')
    return response.json()
  },

  async settle(id: string, data: any) {
    const response = await fetch(`${API_BASE_URL}/settlements/${id}/settle`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to settle')
    return response.json()
  },

  async reject(id: string) {
    const response = await fetch(`${API_BASE_URL}/settlements/${id}/reject`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to reject')
    return response.json()
  },

  async getSummary() {
    const response = await fetch(`${API_BASE_URL}/settlements/summary`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch summary')
    return response.json()
  },
}
