import client from './client'

interface MonthComparisonResponse {
  byCategory: {
    month1: Record<string, number>
    month2: Record<string, number>
    comparison: Record<string, {
      month1: number
      month2: number
      change: number
      changePercent: number
    }>
  }
  comparison: {
    totalExpense1: number
    totalExpense2: number
  }
}

export const comparisonAPI = {
  async getComparison(month1: string, month2: string): Promise<MonthComparisonResponse> {
    const response = await client.post('/expense-comparison/months', { month1, month2 })
    return response.data.data
  },
}
