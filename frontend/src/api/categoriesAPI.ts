import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const categoriesAPI = {
  async getCustomCategories() {
    const response = await fetch(`${API_BASE_URL}/categories/custom`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch custom categories')
    return response.json()
  },

  async createCategory(name: string, icon: string, color: string, parentCategory: string, description: string) {
    const response = await fetch(`${API_BASE_URL}/categories/custom`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ name, icon, color, parentCategory, description }),
    })
    if (!response.ok) throw new Error('Failed to create category')
    return response.json()
  },

  async updateCategory(id: string, data: any) {
    const response = await fetch(`${API_BASE_URL}/categories/custom/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Failed to update category')
    return response.json()
  },

  async deleteCategory(id: string) {
    const response = await fetch(`${API_BASE_URL}/categories/custom/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to delete category')
    return response.json()
  },
}
