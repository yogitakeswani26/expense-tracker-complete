import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { analyticsAPI } from '../api/analytics'
import { expensesAPI } from '../api/expenses'
import { useAuthStore } from '../store/authStore'
import { getCategoryConfig } from '../config/categories'
import type { CategoryAnalysis } from '../types'
import {
  aggregateExpenseRecords,
  compareLatestMonthToPreviousAverage,
  formatCompactInr,
  type DailySpending,
} from '../utils/analyticsMetrics'
import { formatInr } from '../utils/dashboardMetrics'

type TimePeriod = '1M' | '3M' | '6M' | '1Y'

export default function AnalyticsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [categories, setCategories] = useState<CategoryAnalysis | null>(null)
  const [trends, setTrends] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dailySpending, setDailySpending] = useState<DailySpending[]>([])
  const [expandedDate, setExpandedDate] = useState<string | null>(null)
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
      const [trendsRes, summaryRes, expenses] = await Promise.all([
        analyticsAPI.getTrends(months),
        analyticsAPI.getSummary(filters),
        expensesAPI.getByDateRange(filters.startDate, filters.endDate),
      ])
      const expenseData = aggregateExpenseRecords(expenses)
      const totalIncome = Number(summaryRes.summary?.totalIncome) || 0
      setCategories(expenseData.categories)
      setTrends(trendsRes.trends || [])
      setSummary({
        ...summaryRes.summary,
        totalExpense: expenseData.totalExpense,
        totalIncome,
        transactionCount: expenses.length,
        savings: totalIncome - expenseData.totalExpense,
      })
      setDailySpending(expenseData.dailySpending)
      setExpandedDate(null)
    } catch (err: any) {
      console.error(err)
      setError('Could not load analytics for this period. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Get top spending categories
  const getTopCategories = () => {
    if (!categories) return []
    return Object.entries(categories)
      .sort(([, a], [, b]) => b.total - a.total)
      .slice(0, 5)
      .map(([name, data]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: data.total,
        percentage: data.percentage || 0,
      }))
  }

  const expenseTrend = compareLatestMonthToPreviousAverage(trends)
  const priorMonthExpenses = trends.slice(0, -1).map((trend) => Number(trend.expense) || 0)
  const highestPriorMonth = priorMonthExpenses.length > 0 ? Math.max(...priorMonthExpenses) : null
  const topCategories = getTopCategories()
  const trendRecommendation = expenseTrend.direction === 'insufficient'
    ? 'Select at least two months to compare spending.'
    : expenseTrend.direction === 'new'
      ? 'This is new spending in the selected range. More history is needed for a reliable comparison.'
      : expenseTrend.direction === 'increasing'
        ? 'Current month-to-date spending is above the previous-month average. Review recent expenses before month-end.'
        : expenseTrend.direction === 'decreasing'
          ? 'Current month-to-date spending is below the previous-month average.'
          : expenseTrend.currentExpense === 0
            ? 'No spending was recorded in the latest month.'
            : 'Current month-to-date spending is close to the previous-month average.'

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
        <header style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255,255,255,0.1)', position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'rgba(10, 14, 39, 0.96)', backdropFilter: 'blur(10px)' }}>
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

        {/* Summary cards */}
        {summary && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            {/* Transactions */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(99, 102, 241, 0.05) 100%)',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                borderRadius: '16px',
                padding: '20px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '24px' }}>🧾</span>
                <span style={{ fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(99, 102, 241, 0.3)', padding: '4px 8px', borderRadius: '4px', color: '#c7d2fe' }}>Count</span>
              </div>
              <p style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '4px' }}>TRANSACTIONS</p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'white' }}>
                {Number(summary.transactionCount || 0).toLocaleString('en-IN')}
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
              <p style={{ fontSize: '12px', fontWeight: '600', color: '#9ca3af', marginBottom: '4px' }}>NET SAVINGS</p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: summary.savings >= 0 ? '#86efac' : '#fca5a5' }}>
                {summary.savings < 0 ? '−' : ''}₹{Math.abs(Number(summary.savings) || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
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
                      {formatCompactInr(trend.income)}
                    </p>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <p style={{ fontSize: '11px', color: '#d1d5db', marginBottom: '4px' }}>Expense</p>
                    <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#fca5a5' }}>
                      {formatCompactInr(trend.expense)}
                    </p>
                  </div>
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px' }}>
                    <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>Savings</p>
                    <p style={{ fontSize: '14px', fontWeight: 'bold', color: trend.savings >= 0 ? '#86efac' : '#fca5a5' }}>
                      {trend.savings >= 0 ? '+' : '−'}{formatCompactInr(Math.abs(trend.savings))}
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
              <p style={{ fontSize: '12px', color: '#9ca3af', margin: '-10px 0 16px' }}>
                Totals are calculated from the expense records in this date range.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {Object.entries(categories)
                  .sort(([, a], [, b]) => b.total - a.total)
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
                          <p style={{ fontSize: '12px', color: '#9ca3af' }}>
                            {data.count} {data.count === 1 ? 'transaction' : 'transactions'} · {data.percentage?.toFixed(1) || 0}% ({formatInr(data.total)})
                          </p>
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
                      {formatInr(summary.totalExpense / Math.max(1, Object.keys(categories).length))}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Daily transaction breakdown */}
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
              🗓️ Daily Spending
            </h2>
            <p style={{ color: '#9ca3af', fontSize: '12px', margin: '-10px 0 16px' }}>
              {dailySpending.length} days with expenses · {Number(summary?.transactionCount || 0)} transactions
            </p>
            {dailySpending.length === 0 ? (
              <p style={{ color: '#9ca3af', padding: '24px 0', textAlign: 'center' }}>
                No expense transactions in this date range.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '480px', overflowY: 'auto', paddingRight: '4px' }}>
                {dailySpending.map((day) => {
                  const expanded = expandedDate === day.date
                  const displayDate = new Date(`${day.date}T00:00:00`)
                  return (
                    <div key={day.date} style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', overflow: 'hidden' }}>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setExpandedDate(expanded ? null : day.date)}
                        style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(255,255,255,0.04)', color: 'white', border: 0, textAlign: 'left', cursor: 'pointer' }}
                      >
                        <span>
                          <span style={{ display: 'block', fontWeight: 600 }}>
                            {displayDate.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                          <span style={{ display: 'block', color: '#9ca3af', fontSize: '12px', marginTop: '3px' }}>
                            {day.transactionCount} {day.transactionCount === 1 ? 'transaction' : 'transactions'}
                          </span>
                        </span>
                        <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formatInr(day.totalExpense)}</span>
                      </button>
                      {expanded && (
                        <div style={{ padding: '4px 12px 12px' }}>
                          {day.transactions.map((transaction, index) => (
                            <div key={transaction.id || `${day.date}-${index}`} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', paddingTop: '10px', marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                              <div style={{ minWidth: 0 }}>
                                <p style={{ color: '#e5e7eb', fontSize: '13px', margin: 0, overflowWrap: 'anywhere' }}>{transaction.description}</p>
                                <p style={{ color: '#9ca3af', fontSize: '11px', margin: '4px 0 0' }}>
                                  {getCategoryConfig(transaction.category)?.label || transaction.category}
                                  {transaction.subcategory ? ` · ${transaction.subcategory}` : ''}
                                </p>
                              </div>
                              <span style={{ color: '#fca5a5', fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                {formatInr(transaction.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Row - Top Spending & Trend Analysis */}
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
                  <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>{formatInr(cat.value)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Spending Trend */}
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
              📉 Spending Trend
            </h2>
            <div>
              <div style={{ marginBottom: '20px', padding: '16px', backgroundColor: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>Latest Month-to-Date Spending</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#c4b5fd' }}>
                  {formatCompactInr(expenseTrend.currentExpense)}
                </p>
                <p style={{
                  fontSize: '12px',
                  color: expenseTrend.direction === 'increasing' ? '#fca5a5' : expenseTrend.direction === 'decreasing' ? '#86efac' : '#c4b5fd',
                  marginTop: '8px',
                }}>
                  {expenseTrend.label}
                </p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                  <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>Prior-Month Average</p>
                  <p style={{ fontSize: '14px', fontWeight: 'bold', color: 'white' }}>
                    {expenseTrend.previousAverage === null ? '—' : formatCompactInr(expenseTrend.previousAverage)}
                  </p>
                </div>
                <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                  <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>Highest Prior Month</p>
                  <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#fca5a5' }}>
                    {highestPriorMonth === null ? '—' : formatCompactInr(highestPriorMonth)}
                  </p>
                </div>
              </div>
              <div style={{ marginTop: '12px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '4px' }}>Recommendation</p>
                <p style={{ fontSize: '12px', color: '#d1d5db' }}>
                  {trendRecommendation}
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
