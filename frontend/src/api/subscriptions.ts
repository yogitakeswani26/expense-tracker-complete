import client from './client'
import { useAuthStore } from '../store/authStore'

export type SubscriptionFrequency = 'weekly' | 'monthly' | 'yearly'

export interface Subscription {
  _id: string
  name: string
  amount: number
  category: string
  frequency: SubscriptionFrequency
  nextBillingDate: string
}

export interface SubscriptionInput {
  name: string
  amount: number
  category: string
  frequency: SubscriptionFrequency
  nextBillingDate?: string
}

export interface SubscriptionListResponse {
  success: boolean
  subscriptions: Subscription[]
  monthlyCost: number
  yearlyCost: number
}

export const subscriptionsAPI = {
  async create(data: SubscriptionInput) {
    const { familyId } = useAuthStore.getState()
    const response = await client.post('/subscriptions', { ...data, familyId })
    return response.data
  },

  async getAll() {
    const response = await client.get<SubscriptionListResponse>('/subscriptions')
    return response.data
  },

  async getMonthlyCost() {
    const response = await client.get('/subscriptions')
    return response.data.monthlyCost
  },

  async getYearlyCost() {
    const response = await client.get('/subscriptions')
    return response.data.yearlyCost
  },

  async update(id: string, data: Partial<SubscriptionInput>) {
    const response = await client.patch(`/subscriptions/${id}`, data)
    return response.data
  },

  async cancel(id: string) {
    const response = await client.delete(`/subscriptions/${id}`)
    return response.data
  },
}
