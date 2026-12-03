import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const spendingLimitAPI = {
  async checkDailyLimit(customLimit?: number) {
    const params = new URLSearchParams()
    if (customLimit) params.append('customLimit', String(customLimit))

    const response = await fetch(`${API_BASE_URL}/spending-limit/check?${params}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to check daily limit')
    return response.json()
  },
}
