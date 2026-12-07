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

  async add(type: 'owe' | 'owed', personName: string, amount: number, description: string) {
    const response = await fetch(`${API_BASE_URL}/udhaar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ type, personName, amount, description }),
    })
    if (!response.ok) throw new Error('Failed to add udhaar')
    return response.json()
  },

  async settle(id: string, method: 'cash' | 'upi' | 'bank' | 'other' = 'other') {
    const response = await fetch(`${API_BASE_URL}/udhaar/${id}/settle`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ method }),
    })
    if (!response.ok) throw new Error('Failed to settle udhaar')
    return response.json()
  },

  async delete(id: string) {
    const response = await fetch(`${API_BASE_URL}/udhaar/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to delete udhaar')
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
