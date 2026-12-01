import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyticsAPI } from '../api/analytics'
import { useAuthStore } from '../store/authStore'
import type { CategoryAnalysis } from '../types'

export default function AnalyticsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [categories, setCategories] = useState<CategoryAnalysis | null>(null)
  const [trends, setTrends] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadAnalytics()
  }, [isAuthenticated, navigate])

  const loadAnalytics = async () => {
    try {
      const [catRes, trendsRes, summaryRes] = await Promise.all([
        analyticsAPI.getCategories(),
        analyticsAPI.getTrends(6),
        analyticsAPI.getSummary(),
      ])
      setCategories(catRes.categories)
      setTrends(trendsRes.trends || [])
      setSummary(summaryRes.summary)
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">💫</div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-teal-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gradient">📈 Spending Analytics</h1>
            <p className="text-xs text-gray-500 mt-1">Detailed insights into your spending patterns</p>
          </div>
          <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
            ← Back
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-fadeIn">
            <div className="card bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
              <p className="text-xs font-semibold text-teal-700 uppercase">Total Expense</p>
              <p className="text-3xl font-bold text-teal-900 mt-2">
                ₹{summary.totalExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </p>
            </div>

            <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <p className="text-xs font-semibold text-green-700 uppercase">Total Income</p>
              <p className="text-3xl font-bold text-green-900 mt-2">
                ₹{summary.totalIncome.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </p>
            </div>

            <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <p className="text-xs font-semibold text-blue-700 uppercase">Savings</p>
              <p className={`text-3xl font-bold mt-2 ${summary.savings >= 0 ? 'text-blue-900' : 'text-red-900'}`}>
                ₹{summary.savings.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </p>
            </div>

            <div className="card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <p className="text-xs font-semibold text-purple-700 uppercase">Savings Rate</p>
              <p className="text-3xl font-bold text-purple-900 mt-2">{summary.savingsRate}%</p>
            </div>
          </div>
        )}

        {/* Monthly Trends */}
        {trends.length > 0 && (
          <div className="animate-slideIn">
            <h2 className="text-2xl font-bold text-teal-900 mb-6">📊 Monthly Trends (Last 6 Months)</h2>
            <div className="card">
              <div className="space-y-6">
                {trends.map((trend, idx) => (
                  <div key={idx} className="border-b border-gray-200 pb-4 last:border-b-0">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-semibold text-gray-800">{trend.month}</span>
                      <div className="text-sm text-gray-600">
                        Income: <span className="font-semibold text-green-600">₹{trend.income.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span> | Expense:{' '}
                        <span className="font-semibold text-red-600">₹{trend.expense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                      </div>
                    </div>

                    {/* Expense Bar */}
                    <div className="mb-2">
                      <div className="text-xs text-gray-600 mb-1">Expense</div>
                      <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-red-400 to-red-600"
                          style={{
                            width: `${
                              trend.income > 0 ? Math.min(100, (trend.expense / trend.income) * 100) : 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Income Bar */}
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Income</div>
                      <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-green-400 to-green-600" style={{ width: '100%' }} />
                      </div>
                    </div>

                    {/* Savings */}
                    <div className="mt-3 text-sm">
                      <span className={`font-semibold ${trend.savings >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {trend.savings >= 0 ? '✅ Saved:' : '⚠️ Deficit:'} ₹{trend.savings.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Category Analysis */}
        {categories && (
          <div className="animate-slideIn">
            <h2 className="text-2xl font-bold text-teal-900 mb-6">📂 Category Breakdown</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(categories)
                .sort(([, a], [, b]) => (b as any).total - (a as any).total)
                .map(([category, data]: [string, any]) => (
                  <div key={category} className="card animate-scaleIn hover:shadow-lg transition">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-800 capitalize text-lg">{category}</h3>
                        <p className="text-xs text-gray-600 mt-1">{data.count} transactions</p>
                      </div>
                      <span className="badge badge-teal">{data.percentage?.toFixed(1) || 0}%</span>
                    </div>

                    {/* Bar */}
                    <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden mb-3">
                      <div
                        className="h-full bg-gradient-to-r from-teal-400 to-teal-600 transition-all"
                        style={{ width: `${Math.min(100, data.percentage || 0)}%` }}
                      />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Total</p>
                        <p className="font-semibold text-gray-900">
                          ₹{data.total?.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Average</p>
                        <p className="font-semibold text-gray-900">
                          ₹{data.average?.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || 0}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
