import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Toast from '../components/Toast'
import { analyticsAPI } from '../api/analytics'
import { expensesAPI } from '../api/expenses'
import { goalsAPI } from '../api/goals'
import { healthAPI } from '../api/health'
import { moodAPI } from '../api/mood'
import { useAuthStore } from '../store/authStore'
import { eventBus, EVENTS } from '../utils/eventBus'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getCategoryConfig } from '../config/categories'
import type { Expense } from '../types'
import {
  calculateGoalProgress,
  calculateSavingsRate,
  formatInr,
  getCurrencyChangeTrend,
  getPercentageChangeTrend,
  getPercentagePointTrend,
  summarizeDashboardMonths,
} from '../utils/dashboardMetrics'

const trendBadgeStyles = {
  positive: { color: '#86efac', background: 'rgba(34, 197, 94, 0.3)' },
  negative: { color: '#fca5a5', background: 'rgba(239, 68, 68, 0.25)' },
  neutral: { color: '#cbd5e1', background: 'rgba(148, 163, 184, 0.2)' },
}

const moodScale = [
  { emoji: '😢', label: 'Very Bad' },
  { emoji: '😞', label: 'Bad' },
  { emoji: '😕', label: 'Poor' },
  { emoji: '😟', label: 'Worried' },
  { emoji: '😐', label: 'Neutral' },
  { emoji: '🙂', label: 'Ok' },
  { emoji: '😊', label: 'Good' },
  { emoji: '😄', label: 'Great' },
  { emoji: '😁', label: 'Very Good' },
  { emoji: '🤩', label: 'Amazing' },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [recentExpenses, setRecentExpenses] = useState<Expense[] | null>(null)
  const [recentExpensesError, setRecentExpensesError] = useState(false)
  const [savingsGoals, setSavingsGoals] = useState<any[] | null>(null)
  const [savingsGoalsError, setSavingsGoalsError] = useState(false)
  const [healthScore, setHealthScore] = useState<number | null>(null)
  const [healthScoreLoaded, setHealthScoreLoaded] = useState(false)
  const [healthScoreError, setHealthScoreError] = useState(false)
  const [moodEntries, setMoodEntries] = useState<any[] | null>(null)
  const [moodEntriesError, setMoodEntriesError] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else {
      load()
      loadWidgets()
    }

    const unsubscribe = eventBus.subscribe(EVENTS.DATA_CHANGED, () => {
      load()
      loadWidgets()
    })

    return unsubscribe
  }, [isAuthenticated, navigate])

  const load = async () => {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30_000)
    setLoadError('')

    try {
      const [overview, trends, categories] = await Promise.all([
        analyticsAPI.getOverview(controller.signal),
        analyticsAPI.getTrends(12, controller.signal),
        analyticsAPI.getCategories(undefined, controller.signal)
      ])

      setData({
        ...overview.overview,
        chartData: trends.trends || [],
        categoryData: categories.categories || {}
      })
    } catch (error) {
      controller.abort()
      console.error('Failed to load dashboard:', error)
      setData(null)
      setLoadError(
        controller.signal.aborted
          ? 'Dashboard took too long to load. The server may be waking up or unavailable.'
          : 'Dashboard data could not be loaded. Check your connection and try again.'
      )
    } finally {
      clearTimeout(timeoutId)
      setLoading(false)
    }
  }

  const loadWidgets = () => {
    setRecentExpenses(null)
    setRecentExpensesError(false)
    void expensesAPI.getAll()
      .then((expenses) => setRecentExpenses(expenses.slice(0, 3)))
      .catch((error) => {
        console.error('Failed to load recent expenses:', error)
        setRecentExpensesError(true)
        setRecentExpenses([])
      })

    setSavingsGoals(null)
    setSavingsGoalsError(false)
    void goalsAPI.getAll()
      .then((response) => setSavingsGoals(Array.isArray(response.goals) ? response.goals : []))
      .catch((error) => {
        console.error('Failed to load savings goals:', error)
        setSavingsGoalsError(true)
        setSavingsGoals([])
      })

    setHealthScoreLoaded(false)
    setHealthScoreError(false)
    void healthAPI.getLatest()
      .then((response) => {
        const score = response.score?.score
        const numericScore = score === undefined || score === null ? null : Number(score)
        setHealthScore(numericScore !== null && Number.isFinite(numericScore) ? numericScore : null)
      })
      .catch((error) => {
        console.error('Failed to load financial health score:', error)
        setHealthScoreError(true)
        setHealthScore(null)
      })
      .finally(() => setHealthScoreLoaded(true))

    setMoodEntries(null)
    setMoodEntriesError(false)
    void moodAPI.getTrend(30)
      .then((entries) => setMoodEntries(Array.isArray(entries) ? entries : []))
      .catch((error) => {
        console.error('Failed to load mood entries:', error)
        setMoodEntriesError(true)
        setMoodEntries([])
      })
  }

  if (loading) return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', color: '#cbd5e1' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }} />
        <p style={{ margin: 0 }}>Loading dashboard data…</p>
        <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8' }}>The server may take a moment to respond.</p>
      </div>
    </div>
  )

  if (loadError || !data) return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0f172a' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ maxWidth: '440px', textAlign: 'center', color: '#e2e8f0' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '22px' }}>Dashboard didn’t load</h2>
          <p role="alert" style={{ margin: '0 0 20px', color: '#94a3b8' }}>
            {loadError || 'Dashboard data is not available right now.'}
          </p>
          <button
            onClick={() => {
              setLoading(true)
              void load()
              loadWidgets()
            }}
            style={{ border: 0, borderRadius: '8px', padding: '10px 18px', background: '#7c3aed', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  )

  const fname = user?.name?.split(' ')[0] || 'User'
  const income = Number(data?.totalIncome) || 0
  const expense = Number(data?.totalExpense) || 0
  const balance = income - expense
  const monthlyTrends = data?.chartData || []
  const previousMonth = monthlyTrends.length > 1 ? monthlyTrends[monthlyTrends.length - 2] : undefined
  const previousIncome = previousMonth ? Number(previousMonth.income) || 0 : undefined
  const previousExpense = previousMonth ? Number(previousMonth.expense) || 0 : undefined
  const previousBalance = previousMonth
    ? (Number(previousMonth.income) || 0) - (Number(previousMonth.expense) || 0)
    : undefined
  const savingsRate = calculateSavingsRate(income, expense)
  const previousSavingsRate = previousMonth
    ? calculateSavingsRate(Number(previousMonth.income) || 0, Number(previousMonth.expense) || 0)
    : undefined

  // Format chart data from API - normalize keys for Recharts
  const incomeExpenseData = monthlyTrends.map((item: any) => ({
    month: item.month,
    income: Number(item.income) || 0,
    expenses: Number(item.expense) || 0, // Backend returns 'expense', chart expects 'expenses'
    savings: Number(item.savings) || 0
  }))
  const recap = summarizeDashboardMonths(incomeExpenseData)
  const primaryGoal = savingsGoals?.[0]
  const goalTarget = Number(primaryGoal?.targetAmount) || 0
  const goalCurrent = Number(primaryGoal?.currentAmount) || 0
  const goalProgress = calculateGoalProgress(goalCurrent, goalTarget)
  const latestMood = moodEntries?.[moodEntries.length - 1]
  const latestMoodScore = Number(latestMood?.mood)
  const moodDetails = Number.isFinite(latestMoodScore)
    ? moodScale[Math.min(9, Math.max(0, Math.round(latestMoodScore) - 1))]
    : undefined
  const categoryBreakdown = data?.categoryData || {}

  // Category colors - matching the category config
  const categoryColors: Record<string, string> = {
    food: '#dc2626',
    transport: '#2563eb',
    entertainment: '#f97316',
    utilities: '#06b6d4',
    shopping: '#ec4899',
    health: '#10b981',
    education: '#8b5cf6',
    other: '#6b7280'
  }

  // Convert category breakdown to array for pie chart
  const categoryChartData = Object.entries(categoryBreakdown)
    .map(([name, categoryData]: [string, any]) => {
      const categoryId = name.toLowerCase()
      const config = getCategoryConfig(categoryId)
      const rawValue = typeof categoryData === 'object' && categoryData !== null
        ? categoryData.total
        : categoryData
      return {
        name: config?.label || name.charAt(0).toUpperCase() + name.slice(1),
        value: Number(rawValue) || 0,
        color: config?.solidColor || categoryColors[categoryId] || '#8b5cf6',
      }
    })
    .filter((category) => Number.isFinite(category.value) && category.value > 0)

  const statCards = [
    {
      icon: '💰',
      label: 'Total Balance',
      value: formatInr(balance),
      trend: getCurrencyChangeTrend(balance, previousBalance),
      sparkData: incomeExpenseData.map((item: any) => ({ value: item.savings })),
      gradient: 'from-blue-500 to-blue-700',
      borderColor: 'border-blue-400/50'
    },
    {
      icon: '📈',
      label: 'Total Income',
      value: formatInr(income),
      trend: getPercentageChangeTrend(income, previousIncome, true),
      sparkData: incomeExpenseData.map((item: any) => ({ value: item.income })),
      gradient: 'from-green-500 to-green-700',
      borderColor: 'border-green-400/50'
    },
    {
      icon: '📉',
      label: 'Total Expenses',
      value: formatInr(expense),
      trend: getPercentageChangeTrend(expense, previousExpense, false),
      sparkData: incomeExpenseData.map((item: any) => ({ value: item.expenses })),
      gradient: 'from-red-500 to-red-700',
      borderColor: 'border-red-400/50'
    },
    {
      icon: '💎',
      label: 'Savings Rate',
      value: savingsRate === null ? '—' : `${savingsRate.toFixed(1)}%`,
      trend: getPercentagePointTrend(savingsRate, previousSavingsRate),
      sparkData: incomeExpenseData.map((item: any) => ({
        value: calculateSavingsRate(item.income, item.expenses) ?? 0,
      })),
      gradient: 'from-cyan-500 to-cyan-700',
      borderColor: 'border-cyan-400/50'
    },
  ]

  const featureButtons = [
    { icon: '📔', label: 'Daily Money\nDiary', path: '/diary', bgGradient: '#7c3aed, #6d28d9' },
    { icon: '📊', label: 'Expense\nSimulator', path: '/analytics', bgGradient: '#16a34a, #15803d' },
    { icon: '🛍️', label: 'No-Buy List\nAvoid unnecessary', path: '/nobuy', bgGradient: '#dc2626, #991b1b' },
    { icon: '😔', label: 'Regret Spending\nTracker', path: '/regret', bgGradient: '#ea580c, #c2410c' },
    { icon: '📅', label: 'Financial\nCalendar', path: '/spending-calendar', bgGradient: '#2563eb, #1e40af' },
    { icon: '🛒', label: 'Purchase\nHelper', path: '/needs-vs-wants', bgGradient: '#0d9488, #0f766e' },
  ]

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Toast />
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1600px', margin: '0 auto' }}>

          {/* HEADER SECTION */}
          <div style={{ marginBottom: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <h1 style={{ fontSize: '48px', fontWeight: '900', color: 'white', margin: 0, marginBottom: '8px' }}>
                  Good Morning, {fname}! 👋
                </h1>
                <p style={{ fontSize: '16px', color: '#9ca3af', margin: 0 }}>
                  Here's your financial snapshot for this month
                </p>
              </div>
              <input
                type="text"
                placeholder="Search transactions... (e.g. 'pizza', '500')"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  padding: '12px 16px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '2px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '14px',
                  width: '300px',
                  outline: 'none',
                  transition: 'all 0.3s ease'
                }}
              />
            </div>
          </div>

          {/* STAT CARDS - PREMIUM STYLE */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '20px', marginBottom: '40px' }}>
            {statCards.map((card, i) => (
              <div
                key={i}
                style={{
                  background: `linear-gradient(135deg, ${card.gradient} 0%, rgba(255, 255, 255, 0.05) 100%)`,
                  border: `2px solid ${card.borderColor}`,
                  borderRadius: '20px',
                  padding: '24px',
                  backdropFilter: 'blur(10px)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)'
                  e.currentTarget.style.boxShadow = '0 16px 48px rgba(0, 0, 0, 0.4)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.3)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span style={{ fontSize: '32px' }}>{card.icon}</span>
                  <span
                    title="Compared with the previous month"
                    style={{ fontSize: '11px', fontWeight: '700', ...trendBadgeStyles[card.trend.tone], padding: '6px 10px', borderRadius: '6px', textAlign: 'right' }}
                  >
                    {card.trend.label}
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: '#d1d5db', fontWeight: '600', marginBottom: '4px', margin: 0 }}>
                  {card.label}
                </p>
                <h3 style={{ fontSize: '28px', fontWeight: '900', color: 'white', margin: 0, marginBottom: '12px' }}>
                  {card.value}
                </h3>
                {/* Sparkline */}
                <ResponsiveContainer width="100%" height={40}>
                  <LineChart data={card.sparkData}>
                    <Line type="monotone" dataKey="value" stroke={card.gradient.includes('green') ? '#10b981' : card.gradient.includes('red') ? '#ef4444' : card.gradient.includes('cyan') ? '#06b6d4' : '#3b82f6'} dot={false} isAnimationActive={true} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>

          {/* CHARTS ROW */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: '24px', marginBottom: '40px' }}>
            {/* Bar Chart */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(255, 255, 255, 0.03) 100%)',
              border: '2px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '20px',
              padding: '24px',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                📊 Income vs Expenses
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={incomeExpenseData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.08)" vertical={false} />
                  <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '2px solid #8b5cf6',
                      borderRadius: '12px',
                      color: 'white',
                      padding: '12px 16px'
                    }}
                    formatter={(value) => `₹${(value as number).toLocaleString('en-IN')}`}
                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                  />
                  <Bar dataKey="income" fill="#10b981" radius={[10, 10, 0, 0]} />
                  <Bar dataKey="expenses" fill="#8b5cf6" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.15) 0%, rgba(255, 255, 255, 0.03) 100%)',
              border: '2px solid rgba(249, 115, 22, 0.3)',
              borderRadius: '20px',
              padding: '24px',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                🍰 Category-wise Spending
              </h3>
              {categoryChartData.length === 0 ? (
                <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '14px' }}>
                  No category spending to show yet
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                  <div style={{ height: '240px', minWidth: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryChartData}
                          cx="50%"
                          cy="50%"
                          outerRadius={78}
                          innerRadius={42}
                          dataKey="value"
                          animationBegin={0}
                          animationDuration={800}
                        >
                          {categoryChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1f2937',
                            border: '2px solid #f97316',
                            borderRadius: '12px',
                            color: 'white',
                            padding: '8px 12px'
                          }}
                          formatter={(value) => formatInr(Number(value))}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div
                    role="list"
                    aria-label="Spending by category"
                    style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: 0, maxHeight: '240px', overflowY: 'auto', paddingRight: '4px' }}
                  >
                    {categoryChartData.map((category, index) => (
                      <div
                        key={`${category.name}-${index}`}
                        role="listitem"
                        title={`${category.name}: ${formatInr(category.value)}`}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, fontSize: '13px' }}
                      >
                        <span style={{ width: '9px', height: '9px', borderRadius: '50%', flexShrink: 0, background: category.color }} />
                        <span style={{ color: category.color, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                          {category.name}
                        </span>
                        <span style={{ color: 'white', fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {formatInr(category.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* MIDDLE WIDGETS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
            {/* Your Savings Goal */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '16px',
              padding: '20px',
              backdropFilter: 'blur(10px)'
            }}>
              <h4 style={{ fontSize: '14px', color: '#d1d5db', fontWeight: '600', margin: '0 0 12px 0' }}>📌 Your Savings Goal</h4>
              {savingsGoals === null ? (
                <p style={{ fontSize: '14px', color: '#9ca3af', margin: 0 }}>Loading your goals…</p>
              ) : savingsGoalsError ? (
                <p role="alert" style={{ fontSize: '14px', color: '#fca5a5', margin: 0 }}>Your savings goals couldn't be loaded.</p>
              ) : primaryGoal ? (
                <>
                  <p style={{ fontSize: '14px', color: 'white', fontWeight: '700', margin: '0 0 8px' }}>{primaryGoal.name}</p>
                  <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '0 0 10px' }}>
                    {formatInr(goalCurrent)} of {formatInr(goalTarget)}
                  </p>
                  <div
                    role="progressbar"
                    aria-label={`${primaryGoal.name} progress`}
                    aria-valuenow={Math.round(goalProgress)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    style={{ height: '8px', overflow: 'hidden', borderRadius: '8px', background: 'rgba(255,255,255,0.12)', marginBottom: '8px' }}
                  >
                    <div style={{ width: `${goalProgress}%`, height: '100%', background: '#818cf8', borderRadius: '8px' }} />
                  </div>
                  <p style={{ fontSize: '12px', color: '#a5b4fc', margin: '0 0 10px' }}>{Math.round(goalProgress)}% complete</p>
                  <button onClick={() => navigate('/savings-goals')} style={{ border: 0, background: 'none', color: '#c4b5fd', padding: 0, cursor: 'pointer' }}>
                    View goals →
                  </button>
                </>
              ) : (
                <>
                  <p style={{ fontSize: '14px', color: '#9ca3af', margin: '0 0 10px' }}>You haven't created a savings goal yet.</p>
                  <button onClick={() => navigate('/savings-goals')} style={{ border: 0, background: 'none', color: '#c4b5fd', padding: 0, cursor: 'pointer' }}>
                    Create a goal →
                  </button>
                </>
              )}
            </div>

            {/* Financial Health */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '16px',
              padding: '20px',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <h4 style={{ fontSize: '14px', color: '#d1d5db', fontWeight: '600', margin: '0 0 12px 0' }}>💚 Financial Health Score</h4>
              <div style={{ position: 'relative', width: '100px', height: '100px', marginBottom: '8px' }}>
                <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }} viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="6" />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke={healthScore !== null && healthScore < 40 ? '#f87171' : healthScore !== null && healthScore < 70 ? '#fbbf24' : '#10b981'}
                    strokeWidth="6"
                    strokeDasharray={`${(Math.max(0, Math.min(100, healthScore || 0)) / 100) * 282.7} 282.7`}
                    strokeLinecap="round"
                  />
                </svg>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <p style={{ fontSize: '24px', fontWeight: '900', color: 'white', margin: 0 }}>
                    {healthScoreLoaded ? healthScore ?? '—' : '…'}
                  </p>
                </div>
              </div>
              <p role={healthScoreError ? 'alert' : undefined} style={{ fontSize: '12px', color: healthScoreError ? '#fca5a5' : '#9ca3af', fontWeight: '600', margin: 0, textAlign: 'center' }}>
                {healthScoreError
                  ? 'Health score could not be loaded'
                  : healthScoreLoaded && healthScore !== null
                    ? 'out of 100'
                    : healthScoreLoaded
                      ? 'No score calculated yet'
                      : 'Loading score…'}
              </p>
              {healthScoreLoaded && healthScore === null && !healthScoreError && (
                <button onClick={() => navigate('/health-score')} style={{ border: 0, background: 'none', color: '#a7f3d0', padding: '8px 0 0', cursor: 'pointer' }}>
                  Calculate score →
                </button>
              )}
            </div>

            {/* Mood Tracker */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.2) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(234, 179, 8, 0.3)',
              borderRadius: '16px',
              padding: '20px',
              backdropFilter: 'blur(10px)'
            }}>
              <h4 style={{ fontSize: '14px', color: '#d1d5db', fontWeight: '600', margin: '0 0 12px 0' }}>😊 Money Mood Tracker</h4>
              {moodEntries === null ? (
                <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>Loading recent check-ins…</p>
              ) : moodEntriesError ? (
                <p role="alert" style={{ fontSize: '12px', color: '#fca5a5', margin: 0 }}>Mood check-ins couldn't be loaded.</p>
              ) : latestMood && moodDetails ? (
                <>
                  <p style={{ fontSize: '24px', margin: '0 0 4px' }}>{moodDetails.emoji} {moodDetails.label}</p>
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: '0 0 12px' }}>
                    Most recent check-in: {new Date(latestMood.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </p>
                  <button onClick={() => navigate('/mood')} style={{ border: 0, background: 'none', color: '#fde68a', padding: 0, cursor: 'pointer' }}>
                    View mood tracker →
                  </button>
                </>
              ) : (
                <>
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: '0 0 12px' }}>No mood check-ins in the last 30 days.</p>
                  <button onClick={() => navigate('/mood')} style={{ border: 0, background: 'none', color: '#fde68a', padding: 0, cursor: 'pointer' }}>
                    Log your mood →
                  </button>
                </>
              )}
            </div>

            {/* Recent Transactions */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(168, 85, 247, 0.3)',
              borderRadius: '16px',
              padding: '20px',
              backdropFilter: 'blur(10px)'
            }}>
              <h4 style={{ fontSize: '14px', color: '#d1d5db', fontWeight: '600', margin: '0 0 12px 0', display: 'flex', justifyContent: 'space-between' }}>
                💜 Recent Transactions
                <button onClick={() => navigate('/transactions')} style={{ border: 0, background: 'none', padding: 0, fontSize: '12px', color: '#c084fc', cursor: 'pointer' }}>View All →</button>
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {recentExpenses === null ? (
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>Loading recent expenses…</p>
                ) : recentExpensesError ? (
                  <p role="alert" style={{ fontSize: '12px', color: '#fca5a5', margin: 0 }}>Recent expenses couldn't be loaded.</p>
                ) : recentExpenses.length > 0 ? (
                  recentExpenses.map((tx, i) => (
                    <div key={tx._id || tx.id || `${tx.date}-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '8px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px' }}>
                      <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '12px', color: 'white' }}>{tx.description || tx.category}</span>
                      <span style={{ flexShrink: 0, fontSize: '12px', fontWeight: '900', color: '#fca5a5' }}>
                        −{formatInr(Number(tx.amount) || 0)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>No expenses found for this account.</p>
                )}
              </div>
            </div>
          </div>

          {/* FEATURE BUTTONS - COLORFUL GRID */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '16px', marginBottom: '40px' }}>
            {featureButtons.map((btn, i) => (
              <button
                key={i}
                onClick={() => navigate(btn.path)}
                style={{
                  background: `linear-gradient(135deg, ${btn.bgGradient})`,
                  border: 'none',
                  borderRadius: '16px',
                  padding: '24px 16px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
                  backdropFilter: 'blur(10px)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)'
                  e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.4)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.3)'
                }}
              >
                <p style={{ fontSize: '32px', margin: '0 0 8px 0' }}>{btn.icon}</p>
                <p style={{ fontSize: '12px', fontWeight: '700', color: 'white', margin: 0, lineHeight: '1.4', whiteSpace: 'pre-line' }}>
                  {btn.label}
                </p>
              </button>
            ))}
          </div>

          {/* ALERTS & RECAP */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Smart Alerts */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(249, 115, 22, 0.2)',
              borderRadius: '20px',
              padding: '24px',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: 'white', margin: '0 0 16px 0', display: 'flex', justifyContent: 'space-between' }}>
                🔔 Smart Alerts
                <button onClick={() => navigate('/analytics')} style={{ border: 0, background: 'none', padding: 0, fontSize: '12px', color: '#fed7aa', cursor: 'pointer' }}>View All →</button>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {balance > 0 ? (
                  <div style={{ padding: '12px', background: 'rgba(34, 197, 94, 0.2)', borderRadius: '12px', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                    <p style={{ fontSize: '12px', color: '#86efac', fontWeight: '600', margin: 0 }}>✅ Positive net savings this month: {formatInr(balance)}</p>
                  </div>
                ) : balance < 0 ? (
                  <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.2)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                    <p style={{ fontSize: '12px', color: '#fca5a5', fontWeight: '600', margin: 0 }}>⚠️ Expenses exceed income. Time to reduce spending!</p>
                  </div>
                ) : (
                  <div style={{ padding: '12px', background: 'rgba(148, 163, 184, 0.15)', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.25)' }}>
                    <p style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: '600', margin: 0 }}>Income and expenses are currently balanced.</p>
                  </div>
                )}
                <div style={{ padding: '12px', background: 'rgba(99, 102, 241, 0.2)', borderRadius: '12px', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
                  <p style={{ fontSize: '12px', color: '#c7d2fe', fontWeight: '600', margin: 0 }}>💰 Income this month: {formatInr(income)}</p>
                </div>
                <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.2)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                  <p style={{ fontSize: '12px', color: '#fca5a5', fontWeight: '600', margin: 0 }}>📉 Expenses this month: {formatInr(expense)}</p>
                </div>
              </div>
            </div>

            {/* Year's Recap */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(168, 85, 247, 0.2)',
              borderRadius: '20px',
              padding: '24px',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: 'white', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                🎁 Last 12 Months Recap
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ color: '#d1d5db', fontSize: '14px', margin: 0 }}>Total Spend</p>
                  <p style={{ color: 'white', fontWeight: 'bold', fontSize: '14px', margin: 0 }}>{formatInr(recap.totalExpenses)}</p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ color: '#d1d5db', fontSize: '14px', margin: 0 }}>Net Savings</p>
                  <p style={{ color: recap.netSavings >= 0 ? '#86efac' : '#fca5a5', fontWeight: 'bold', fontSize: '14px', margin: 0 }}>{formatInr(recap.netSavings)}</p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ color: '#d1d5db', fontSize: '14px', margin: 0 }}>Best Saving Month</p>
                  <p style={{ color: '#06b6d4', fontWeight: 'bold', fontSize: '14px', margin: 0 }}>
                    {recap.bestSavingMonth || 'No surplus yet'}
                  </p>
                </div>
                <button onClick={() => navigate('/analytics')} style={{
                  width: '100%',
                  marginTop: '8px',
                  padding: '12px',
                  background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
                  border: 'none',
                  borderRadius: '10px',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.02)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)'
                  }}
                >
                  View Analytics →
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
