import { API_BASE_URL } from './client'
import { getToken } from '../store/authStore'

export interface CalendarMonthResponse {
  success: boolean
  calendar: {
    days: Array<{
      dayOfMonth: number
      totalExpense: number
      transactionCount: number
    }>
  }
}

export const calendarAPI = {
  async getMonthExpenses(month: number, year: number): Promise<CalendarMonthResponse> {
    const monthStr = `${year}-${String(month).padStart(2, '0')}`
    const response = await fetch(`${API_BASE_URL}/calendar/${monthStr}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    })
    if (!response.ok) throw new Error('Failed to fetch calendar expenses')
    return response.json()
  },
}
