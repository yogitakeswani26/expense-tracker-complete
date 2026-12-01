import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export const challengesAPI = {
  async start(type: string, duration: number) {
    const response = await fetch(`${API_BASE_URL}/challenges/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ type, duration }),
    })
    return response.json()
  },
  async getActive() {
    const response = await fetch(`${API_BASE_URL}/challenges/active`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
  async getStats() {
    const response = await fetch(`${API_BASE_URL}/challenges/stats`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
}

export const moodAPI = {
  async add(mood: string, amount: number, category: string) {
    const response = await fetch(`${API_BASE_URL}/mood`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ mood, amount, category }),
    })
    return response.json()
  },
  async getStats() {
    const response = await fetch(`${API_BASE_URL}/mood/stats`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
}

export const diaryAPI = {
  async addEntry(entry: string, mood: string, amount?: number) {
    const response = await fetch(`${API_BASE_URL}/diary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ entry, mood, amount }),
    })
    return response.json()
  },
  async getEntries(days = 30) {
    const response = await fetch(`${API_BASE_URL}/diary?days=${days}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
  async getToday() {
    const response = await fetch(`${API_BASE_URL}/diary/today`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
}

export const noBuyAPI = {
  async add(name: string, price: number, category: string, priority: string) {
    const response = await fetch(`${API_BASE_URL}/nobuy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ name, price, category, priority }),
    })
    return response.json()
  },
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/nobuy`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
  async remove(id: string) {
    const response = await fetch(`${API_BASE_URL}/nobuy/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
}

export const regretAPI = {
  async add(expenseId: string, amount: number, category: string, description: string, regretLevel: number) {
    const response = await fetch(`${API_BASE_URL}/regret`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ expenseId, amount, category, description, regretLevel }),
    })
    return response.json()
  },
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/regret`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
  async getStats() {
    const response = await fetch(`${API_BASE_URL}/regret/stats`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
}

export const healthAPI = {
  async calculate() {
    const response = await fetch(`${API_BASE_URL}/health/calculate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
  async getLatest() {
    const response = await fetch(`${API_BASE_URL}/health/latest`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
    return response.json()
  },
}
