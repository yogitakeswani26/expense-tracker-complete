import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export interface MoneyLeakSubscription {
  id: string
  name: string
  category: string
  amount: number
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  nextBillingDate: string
  monthlyAmount: number
}

export interface MoneyLeakResponse {
  success: boolean
  data: Array<{
    category: string
    count: number
    totalAmount: number
    monthlyImpact: number
  }>
  subscriptions: MoneyLeakSubscription[]
}

export const moneyLeakAPI = {
  async analyze(threshold: number = 500, limit: number = 5): Promise<MoneyLeakResponse> {
    const response = await fetch(`${API_BASE_URL}/money-leak/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ threshold, limit }),
    })
    if (!response.ok) throw new Error('Failed to analyze money leaks')
    return response.json()
  },
}
