import { API_BASE_URL } from './client'
import { getToken, useAuthStore } from '../store/authStore'

export const incomeAPI = {
  async create(data: any) {
    const { familyId } = useAuthStore.getState()
    const response = await fetch(`${API_BASE_URL}/income`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ ...data, familyId }),
    })
    if (!response.ok) throw new Error('Failed to create income')
    return response.json()
  },

  async getAll(filters?: any) {
    const params = new URLSearchParams()
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)

    const response = await fetch(`${API_BASE_URL}/income?${params}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch income')
    return response.json()
  },

  async update(id: string, data: any) {
    const { familyId } = useAuthStore.getState()
    const response = await fetch(`${API_BASE_URL}/income/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ ...data, familyId }),
    })
    if (!response.ok) throw new Error('Failed to update income')
    return response.json()
  },

  async delete(id: string) {
    const response = await fetch(`${API_BASE_URL}/income/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to delete income')
    return response.json()
  },
}
