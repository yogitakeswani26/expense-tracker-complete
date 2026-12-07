import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const analyticsAPI = {
  async getOverview(signal?: AbortSignal) {
    const response = await fetch(`${API_BASE_URL}/analytics/overview`, {
      headers: { Authorization: `Bearer ${getToken()}` },
      signal,
    })
    if (!response.ok) throw new Error('Failed to fetch overview')
    return response.json()
  },

  async getSpending(filters?: any) {
    const params = new URLSearchParams()
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)

    const response = await fetch(`${API_BASE_URL}/analytics/spending?${params}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch spending')
    return response.json()
  },

  async getCategories(filters?: any, signal?: AbortSignal) {
    const params = new URLSearchParams()
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)

    const response = await fetch(`${API_BASE_URL}/analytics/categories?${params}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
      signal,
    })
    if (!response.ok) throw new Error('Failed to fetch categories')
    return response.json()
  },

  async getTrends(months?: number, signal?: AbortSignal) {
    const params = new URLSearchParams()
    if (months) params.append('months', String(months))

    const response = await fetch(`${API_BASE_URL}/analytics/trends?${params}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
      signal,
    })
    if (!response.ok) throw new Error('Failed to fetch trends')
    return response.json()
  },

  async getWeekdays(months?: number) {
    const params = new URLSearchParams()
    if (months) params.append('months', String(months))
    const response = await fetch(`${API_BASE_URL}/analytics/weekdays?${params}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch weekday spending')
    return response.json()
  },

  async getInsights() {
    const response = await fetch(`${API_BASE_URL}/analytics/insights`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch insights')
    return response.json()
  },

  async getBudgetStatus() {
    const response = await fetch(`${API_BASE_URL}/analytics/budget-status`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch budget status')
    return response.json()
  },

  async getSummary(filters?: any) {
    const params = new URLSearchParams()
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)

    const response = await fetch(`${API_BASE_URL}/analytics/summary?${params}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch summary')
    return response.json()
  },
}
