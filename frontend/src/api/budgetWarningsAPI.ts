import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const budgetWarningsAPI = {
  async getWarnings() {
    const response = await fetch(`${API_BASE_URL}/budget-warnings/warnings`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch budget warnings')
    return response.json()
  },
}
