import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { analyticsAPI } from '../api/analytics'
import { useAuthStore } from '../store/authStore'
import type { CategoryAnalysis } from '../types'

type TimePeriod = '1M' | '3M' | '6M' | '1Y'

export default function AnalyticsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [categories, setCategories] = useState<CategoryAnalysis | null>(null)
  const [trends, setTrends] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [weekdayData, setWeekdayData] = useState<{ day: string; spending: number }[]>([])
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('6M')

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadAnalytics()
  }, [isAuthenticated, navigate, timePeriod])

  const loadAnalytics = async () => {
    try {
      setLoading(true)
      setError('')
      const monthsMap = { '1M': 1, '3M': 3, '6M': 6, '1Y': 12 }
      const months = monthsMap[timePeriod]
      const endDate = new Date()
      const startDate = new Date(endDate.getFullYear(), endDate.getMonth() - months + 1, 1)
      const filters = { startDate: startDate.toISOString(), endDate: endDate.toISOString() }
      const [catRes, trendsRes, summaryRes, weekdayRes] = await Promise.all([
        analyticsAPI.getCategories(filters),
        analyticsAPI.getTrends(months),
        analyticsAPI.getSummary(filters),
        analyticsAPI.getWeekdays(months),
      ])
      setCategories(catRes.categories)
      setTrends(trendsRes.trends || [])
      setSummary(summaryRes.summary)
      setWeekdayData(weekdayRes?.weekdays || [])
    } catch (err: any) {
      console.error(err)
      setError('Could not load analytics for this period. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getHeatmapData = () => {
    const maxSpending = Math.max(...weekdayData.map((day) => day.spending), 0)
    return weekdayData.map((day) => ({
      ...day,
      intensity: maxSpending > 0 ? Math.min(4, Math.ceil(day.spending / maxSpending * 4)) : 0,
    }))
  }

  // Calculate trend prediction
  const getTrendPrediction = () => {
    if (!trends || trends.length === 0) return null
    const lastExpense = trends[trends.length - 1]?.expense || 0
    const avgExpense = trends.reduce((sum, t) => sum + (t.expense || 0), 0) / Math.max(1, trends.length)
    const trendPercent = avgExpense > 0 ? Math.round(((lastExpense - avgExpense) / avgExpense) * 100) : 0
    return { prediction: lastExpense, change: trendPercent }
  }

  // Get top spending categories
  const getTopCategories = () => {
    if (!categories) return []
    return Object.entries(categories)
      .sort(([, a], [, b]) => (b as any).total - (a as any).total)
      .slice(0, 5)
      .map(([name, data]: [string, any]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: data.total,
        percentage: data.percentage || 0,
      }))
  }

  // Get heatmap visualization
  const heatmapData = getHeatmapData()
  const trendPrediction = getTrendPrediction()
  const topCategories = getTopCategories()

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {/* Header */}
        <header style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255,255,255,0.1)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: 'white' }}>📊 Financial Analytics</h1>
            <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>Deep insights into your spending patterns and financial trends</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '10px 20px',
              backgroundColor: 'rgba(139, 92, 246, 0.2)',
              border: '1px solid rgba(139, 92, 246, 0.5)',
              borderRadius: '8px',
              color: '#c4b5fd',
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '14px',
              transition: 'all 0.2s',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.3)'
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.7)'
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.2)'
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.5)'
            }}
          >
            ← Back to Dashboard
          </button>
        </div>
      </header>

      <main style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Time Period Filters */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
          {(['1M', '3M', '6M', '1Y'] as TimePeriod[]).map((period) => (
            <button
              key={period}
              onClick={() => {
                setTimePeriod(period)
              }}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: `1px solid ${timePeriod === period ? 'rgba(99, 102, 241, 0.8)' : 'rgba(255, 255, 255, 0.1)'}`,
                backgroundColor: timePeriod === period ? 'rgba(99, 102, 241, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                color: timePeriod === period ? '#a5b4fc' : '#d1d5db',
                fontWeight: '500',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                if (timePeriod !== period) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                }
              }}
              onMouseOut={(e) => {
                if (timePeriod !== period) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                }
              }}
            >
              {period}
            </button>
          ))}
        </div>

        {error && (
          <div style={{ color: '#fecaca', background: 'rgba(127,29,29,0.3)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '12px 16px', marginBottom: '24px' }}>
            {error}
          </div>
        )}

        {/* 5 Stat Cards */}
        {summary && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            {/* Total Spending */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '16px',
                padding: '20px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '24px' }}>💸</span>
                <span style={{ fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(239, 68, 68, 0.3)', padding: '4px 8px', borderRadius: '4px', color: '#fca5a5' }}>Total</span>
              </div>
              <p style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '4px' }}>TOTAL SPENDING</p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'white' }}>
                ₹{summary.totalExpense?.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || 0}
              </p>
            </div>

            {/* Total Income */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(34, 197, 94, 0.05) 100%)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '16px',
                padding: '20px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '24px' }}>📈</span>
                <span style={{ fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(34, 197, 94, 0.3)', padding: '4px 8px', borderRadius: '4px', color: '#86efac' }}>Income</span>
              </div>
              <p style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '4px' }}>TOTAL INCOME</p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'white' }}>
                ₹{summary.totalIncome?.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || 0}
              </p>
            </div>

            {/* Total Expenses */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1) 0%, rgba(249, 115, 22, 0.05) 100%)',
                border: '1px solid rgba(249, 115, 22, 0.3)',
                borderRadius: '16px',
                padding: '20px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '24px' }}>💔</span>
                <span style={{ fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(249, 115, 22, 0.3)', padding: '4px 8px', borderRadius: '4px', color: '#fed7aa' }}>Expenses</span>
              </div>
              <p style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '4px' }}>TOTAL EXPENSES</p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'white' }}>
                ₹{summary.totalExpense?.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || 0}
              </p>
            </div>

            {/* Savings */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                borderRadius: '16px',
                padding: '20px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '24px' }}>💎</span>
                <span style={{ fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(59, 130, 246, 0.3)', padding: '4px 8px', borderRadius: '4px', color: '#93c5fd' }}>Savings</span>
              </div>
              <p style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '4px' }}>TOTAL SAVINGS</p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: summary.savings >= 0 ? '#86efac' : '#fca5a5' }}>
                ₹{summary.savings?.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || 0}
              </p>
            </div>

            {/* Trend */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(168, 85, 247, 0.05) 100%)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                borderRadius: '16px',
                padding: '20px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '24px' }}>📊</span>
                <span style={{ fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(168, 85, 247, 0.3)', padding: '4px 8px', borderRadius: '4px', color: '#d8b4fe' }}>Trend</span>
              </div>
              <p style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '4px' }}>TREND (Last Month)</p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: trendPrediction && trendPrediction.change >= 0 ? '#fca5a5' : '#86efac' }}>
                {trendPrediction && trendPrediction.change >= 0 ? '↑' : '↓'} {Math.abs(trendPrediction?.change || 0)}%
              </p>
            </div>
          </div>
        )}

        {/* Monthly Comparison Chart */}
        {trends.length > 0 && (
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(99, 102, 241, 0.05) 100%)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '24px',
              backdropFilter: 'blur(10px)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              📊 Monthly Comparison
            </h2>
            <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '12px' }}>
              {trends.map((trend, idx) => (
                <div key={idx} style={{ flex: '0 0 150px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <p style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '8px' }}>{trend.month}</p>
                  <div style={{ marginBottom: '12px' }}>
                    <p style={{ fontSize: '11px', color: '#d1d5db', marginBottom: '4px' }}>Income</p>
                    <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#86efac' }}>
                      ₹{(trend.income / 1000).toFixed(1)}K
                    </p>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <p style={{ fontSize: '11px', color: '#d1d5db', marginBottom: '4px' }}>Expense</p>
                    <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#fca5a5' }}>
                      ₹{(trend.expense / 1000).toFixed(1)}K
                    </p>
                  </div>
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px' }}>
                    <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>Savings</p>
                    <p style={{ fontSize: '14px', fontWeight: 'bold', color: trend.savings >= 0 ? '#86efac' : '#fca5a5' }}>
                      {trend.savings >= 0 ? '+' : '−'}₹{(Math.abs(trend.savings) / 1000).toFixed(1)}K
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Two Column Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px', marginBottom: '24px' }}>
          {/* Category Breakdown Pie Chart */}
          {categories && Object.keys(categories).length > 0 && (
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '16px',
                padding: '24px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                🥧 Category Breakdown
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {Object.entries(categories)
                  .sort(([, a], [, b]) => (b as any).total - (a as any).total)
                  .slice(0, 4)
                  .map(([category, data]: [string, any], idx) => {
                    const colors = ['#ff6b6b', '#ffa500', '#4169e1', '#9370db']
                    return (
                      <div key={category} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '3px',
                            backgroundColor: colors[idx % colors.length],
                          }}
                        />
                        <div>
                          <p style={{ fontSize: '13px', color: '#d1d5db', marginBottom: '2px', textTransform: 'capitalize' }}>{category}</p>
                          <p style={{ fontSize: '12px', color: '#9ca3af' }}>{data.percentage?.toFixed(1) || 0}% (₹{(data.total / 1000).toFixed(1)}K)</p>
                        </div>
                      </div>
                    )
                  })}
              </div>
              <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>Total Categories</p>
                    <p style={{ fontSize: '16px', fontWeight: 'bold', color: 'white' }}>{Object.keys(categories).length}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>Avg per Category</p>
                    <p style={{ fontSize: '16px', fontWeight: 'bold', color: 'white' }}>
                      ₹{(summary.totalExpense / Math.max(1, Object.keys(categories).length) / 1000).toFixed(1)}K
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Spending Heatmap */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(246, 194, 125, 0.1) 0%, rgba(246, 194, 125, 0.05) 100%)',
              border: '1px solid rgba(246, 194, 125, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              backdropFilter: 'blur(10px)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🔥 Spending Heatmap (by Day)
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', marginBottom: '16px' }}>
              {heatmapData.map((data, idx) => {
                const intensities = [
                  'rgba(255,255,255,0.05)',
                  'rgba(34, 197, 94, 0.2)',
                  'rgba(34, 197, 94, 0.4)',
                  'rgba(34, 197, 94, 0.6)',
                  'rgba(34, 197, 94, 0.8)',
                ]
                return (
                  <div
                    key={idx}
                    style={{
                      background: intensities[data.intensity],
                      border: '1px solid rgba(34, 197, 94, 0.3)',
                      borderRadius: '8px',
                      padding: '12px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.6)'
                      e.currentTarget.style.transform = 'scale(1.05)'
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.3)'
                      e.currentTarget.style.transform = 'scale(1)'
                    }}
                  >
                    <p style={{ fontSize: '12px', fontWeight: '600', color: '#d1d5db', marginBottom: '4px' }}>{data.day}</p>
                    <p style={{ fontSize: '12px', color: '#9ca3af' }}>₹{data.spending}</p>
                  </div>
                )
              })}
            </div>
            <div style={{ fontSize: '11px', color: '#9ca3af', textAlign: 'center' }}>
              Darker shade indicates higher spending
            </div>
          </div>
        </div>

        {/* Bottom Row - Top Spending & Trend Prediction */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          {/* Top Spending Categories */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(236, 72, 153, 0.05) 100%)',
              border: '1px solid rgba(236, 72, 153, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              backdropFilter: 'blur(10px)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🎯 Top Spending Categories
            </h2>
            <div>
              {topCategories.map((cat, idx) => (
                <div key={idx} style={{ marginBottom: '16px', paddingBottom: idx < topCategories.length - 1 ? '16px' : '0', borderBottom: idx < topCategories.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <p style={{ fontSize: '13px', fontWeight: '600', color: '#d1d5db' }}>{idx + 1}. {cat.name}</p>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(236, 72, 153, 0.3)', padding: '4px 8px', borderRadius: '4px', color: '#f472b6' }}>
                      {cat.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        backgroundColor: '#f472b6',
                        width: `${cat.percentage}%`,
                        transition: 'width 0.3s',
                      }}
                    />
                  </div>
                  <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>₹{(cat.value / 1000).toFixed(1)}K</p>
                </div>
              ))}
            </div>
          </div>

          {/* Trend Predictions */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(139, 92, 246, 0.05) 100%)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              backdropFilter: 'blur(10px)',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🔮 Trend Predictions
            </h2>
            <div>
              <div style={{ marginBottom: '20px', padding: '16px', backgroundColor: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>Predicted Next Month Spending</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#c4b5fd' }}>
                  ₹{trendPrediction && (trendPrediction.prediction / 1000).toFixed(1)}K
                </p>
                <p style={{ fontSize: '12px', color: trendPrediction && trendPrediction.change >= 0 ? '#fca5a5' : '#86efac', marginTop: '8px' }}>
                  {trendPrediction && trendPrediction.change >= 0 ? '↑ Increasing' : '↓ Decreasing'} by {Math.abs(trendPrediction?.change || 0)}%
                </p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                  <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>Monthly Average</p>
                  <p style={{ fontSize: '14px', fontWeight: 'bold', color: 'white' }}>
                    ₹{trends.length > 0 ? ((trends.reduce((sum, t) => sum + (t.expense || 0), 0) / trends.length) / 1000).toFixed(1) : 0}K
                  </p>
                </div>
                <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                  <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>Highest Month</p>
                  <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#fca5a5' }}>
                    ₹{trends.length > 0 ? (Math.max(...trends.map(t => t.expense || 0)) / 1000).toFixed(1) : 0}K
                  </p>
                </div>
              </div>
              <div style={{ marginTop: '12px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>Recommendation</p>
                <p style={{ fontSize: '12px', color: '#d1d5db' }}>
                  {trendPrediction && trendPrediction.change >= 5 ? 'Your spending is increasing. Consider reviewing your budget.' : 'Your spending is stable. Keep up the good habits!'}
                </p>
              </div>
            </div>
          </div>
        </div>
        </main>
      </div>
    </div>
  )
}
