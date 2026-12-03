import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const weeklyAPI = {
  async getSummary(filters?: any) {
    const params = new URLSearchParams()
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)

    const response = await fetch(`${API_BASE_URL}/analytics/summary?${params}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch weekly summary')
    return response.json()
  },

  async getTrends(months: number = 4) {
    const response = await fetch(`${API_BASE_URL}/analytics/trends?months=${months}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch trends')
    return response.json()
  },

  async getSpending(filters?: any) {
    const params = new URLSearchParams()
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)

    const response = await fetch(`${API_BASE_URL}/analytics/spending?${params}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch spending')
    return response.json()
  },
}
