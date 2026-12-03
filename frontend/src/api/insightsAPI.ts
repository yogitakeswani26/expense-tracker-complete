import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const insightsAPI = {
  async getInsights() {
    const response = await fetch(`${API_BASE_URL}/analytics/insights`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch insights')
    return response.json()
  },

  async getBudgetStatus() {
    const response = await fetch(`${API_BASE_URL}/analytics/budget-status`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch budget status')
    return response.json()
  },

  async getOverview() {
    const response = await fetch(`${API_BASE_URL}/analytics/overview`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch overview')
    return response.json()
  },

  async getSummary(filters?: any) {
    const params = new URLSearchParams()
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)

    const response = await fetch(`${API_BASE_URL}/analytics/summary?${params}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch summary')
    return response.json()
  },
}
