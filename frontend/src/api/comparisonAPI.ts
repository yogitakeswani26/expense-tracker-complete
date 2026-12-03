import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const comparisonAPI = {
  async getOverview() {
    const response = await fetch(`${API_BASE_URL}/analytics/overview`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch overview')
    return response.json()
  },

  async getCategories(filters?: any) {
    const params = new URLSearchParams()
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)

    const response = await fetch(`${API_BASE_URL}/analytics/categories?${params}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch categories')
    return response.json()
  },

  async getComparison(period: string = 'month') {
    const response = await fetch(`${API_BASE_URL}/analytics/spending`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch comparison data')
    return response.json()
  },
}
