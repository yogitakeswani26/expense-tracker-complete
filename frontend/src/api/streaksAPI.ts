import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const streaksAPI = {
  async getStreaks() {
    const response = await fetch(`${API_BASE_URL}/streaks`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch streaks')
    return response.json()
  },
}
