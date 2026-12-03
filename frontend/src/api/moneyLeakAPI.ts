import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const moneyLeakAPI = {
  async analyze(threshold: number = 500, limit: number = 5) {
    const response = await fetch(`${API_BASE_URL}/money-leak/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ threshold, limit }),
    })
    if (!response.ok) throw new Error('Failed to analyze money leaks')
    return response.json()
  },
}
