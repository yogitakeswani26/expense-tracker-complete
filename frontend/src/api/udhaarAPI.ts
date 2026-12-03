import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const udhaarAPI = {
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/udhaar`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch udhaar')
    return response.json()
  },

  async add(type: string, otherUserId: string, amount: number, description: string) {
    const response = await fetch(`${API_BASE_URL}/udhaar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ type, otherUserId, amount, description }),
    })
    if (!response.ok) throw new Error('Failed to add udhaar')
    return response.json()
  },

  async settle(id: string, settledAmount: number, method: string) {
    const response = await fetch(`${API_BASE_URL}/udhaar/${id}/settle`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ settledAmount, method }),
    })
    if (!response.ok) throw new Error('Failed to settle udhaar')
    return response.json()
  },

  async getBalance() {
    const response = await fetch(`${API_BASE_URL}/udhaar`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch balance')
    const data = await response.json()
    return data.balance
  },
}
