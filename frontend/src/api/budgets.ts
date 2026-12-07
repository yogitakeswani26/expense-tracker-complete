import { API_BASE_URL } from './client'
import { getToken, useAuthStore } from '../store/authStore'

export const budgetsAPI = {
  async create(data: any) {
    const { familyId } = useAuthStore.getState()
    const response = await fetch(`${API_BASE_URL}/budgets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ ...data, familyId }),
    })
    if (!response.ok) throw new Error('Failed to create budget')
    return response.json()
  },

  async getAll() {
    const response = await fetch(`${API_BASE_URL}/budgets`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch budgets')
    return response.json()
  },

  async update(id: string, data: any) {
    const { familyId } = useAuthStore.getState()
    const response = await fetch(`${API_BASE_URL}/budgets/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify(familyId ? { ...data, familyId } : data),
    })
    if (!response.ok) throw new Error('Failed to update budget')
    return response.json()
  },

  async delete(id: string) {
    const response = await fetch(`${API_BASE_URL}/budgets/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to delete budget')
    return response.json()
  },

  async getAlerts(id: string) {
    const response = await fetch(`${API_BASE_URL}/budgets/${id}/alerts`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch alerts')
    return response.json()
  },
}
