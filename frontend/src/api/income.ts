import { API_BASE_URL } from './client'
import { getToken, useAuthStore } from '../store/authStore'
import type { Income } from '../types'
import { normalizeIncomeRecord, type RawIncomeRecord } from '../utils/incomeMetrics'

export interface IncomeInput {
  amount: number
  source: string
  date?: string
  notes?: string
  isRecurring?: boolean
  recurringPattern?: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly'
}

export const incomeAPI = {
  async create(data: IncomeInput) {
    const { familyId } = useAuthStore.getState()
    const response = await fetch(`${API_BASE_URL}/income`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ ...data, familyId }),
    })
    if (!response.ok) {
      const error = await response.json()
      const details = Array.isArray(error.details)
        ? error.details.map((detail: { message?: string }) => detail.message).filter(Boolean).join('; ')
        : error.error
      throw new Error(details || `Failed to create income (${response.status})`)
    }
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
    const data = await response.json()
    if (!Array.isArray(data.incomes)) throw new Error('Invalid income response')
    return { ...data, incomes: data.incomes.map((income: RawIncomeRecord) => normalizeIncomeRecord(income)) }
  },

  async getByDateRange(startDate: string, endDate: string): Promise<Income[]> {
    const pageSize = 500
    const incomes: Income[] = []

    for (let skip = 0; ; skip += pageSize) {
      const params = new URLSearchParams({
        startDate,
        endDate,
        skip: String(skip),
        limit: String(pageSize),
      })
      const response = await fetch(`${API_BASE_URL}/income?${params}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      })
      if (!response.ok) throw new Error('Failed to fetch income')

      const data = await response.json()
      if (!Array.isArray(data.incomes)) throw new Error('Invalid income response')
      incomes.push(...data.incomes.map((income: RawIncomeRecord) => normalizeIncomeRecord(income)))
      if (data.incomes.length < pageSize) return incomes
    }
  },

  async update(id: string, data: Partial<IncomeInput>) {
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
    if (!response.ok) {
      const error = await response.json()
      const details = Array.isArray(error.details)
        ? error.details.map((detail: { message?: string }) => detail.message).filter(Boolean).join('; ')
        : error.error
      throw new Error(details || `Failed to delete income (${response.status})`)
    }
    return response.json()
  },
}
