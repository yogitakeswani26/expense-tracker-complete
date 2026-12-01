import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { analyticsAPI } from '../api/analytics'
import { subscriptionsAPI } from '../api/subscriptions'
import { goalsAPI } from '../api/goals'
import { challengesAPI } from '../api/challenges'
import { healthAPI } from '../api/challenges'
import { useAuthStore } from '../store/authStore'

export default function Dashboard() {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const [overview, setOverview] = useState<any>(null)
  const [subs, setSubs] = useState<any>(null)
  const [goals, setGoals] = useState<any[]>([])
  const [active, setActive] = useState<any>(null)
  const [health, setHealth] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadData()
  }, [isAuthenticated, navigate])

  const loadData = async () => {
    setLoading(true)
    try {
      const [resOverview, resSubs, resGoals, resChallenge, resHealth] = await Promise.all([
        analyticsAPI.getOverview(),
        subscriptionsAPI.getAll(),
        goalsAPI.getAll(),
        challengesAPI.getActive(),
        healthAPI.getLatest(),
      ])
      setOverview(resOverview.overview)
      setSubs(resSubs)
      setGoals(resGoals.goals || [])
      setActive(resChallenge.challenge)
      setHealth(resHealth.score)
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex gap-6 min-h-screen dashboard-bg">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center text-gray-400">
          <div className="animate-pulse">Loading your finances...</div>
        </div>
      </div>
    )
  }

  const userName = user?.name || 'User'
  const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase()

  return (
    <div className="flex gap-6 min-h-screen dashboard-bg">
      <Sidebar />

      <div className="dashboard-main flex-1 overflow-y-auto pb-8">
        {/* Header Section */}
        <div className="dashboard-header sticky top-0 z-10 pb-6">
          <div className="flex items-center justify-between gap-6">
            <div className="flex-1">
              <h1 className="dashboard-greeting">Good Morning, {userName.split(' ')[0]}! 👋</h1>
              <p className="dashboard-subtext">Here's your financial snapshot for this month</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="dashboard-search">
                <input
                  type="text"
                  placeholder="Search transactions..."
                  className="dashboard-search-input"
                />
              </div>
              <div className="dashboard-avatar">
                {initials}
              </div>
            </div>
          </div>
        </div>

        {/* Hero Section with Motivation */}
        <div className="dashboard-hero mb-8">
          <div className="dashboard-hero-content">
            <div>
              <p className="dashboard-hero-title">💡 Spend wisely today,<br/>Live better tomorrow! 💚</p>
            </div>
            <div className="dashboard-hero-avatar">
              <div className="avatar-circle">👤</div>
            </div>
          </div>
        </div>

        {/* Top Stats Grid */}
        {overview && (
          <div className="grid grid-cols-5 gap-4 mb-8">
            <div className="dashboard-stat-card purple-gradient">
              <div className="stat-icon">💰</div>
              <div className="stat-label">Total Balance</div>
              <div className="stat-value">₹{overview.totalIncome.toLocaleString()}</div>
              <div className="stat-change positive">+12%</div>
            </div>
            <div className="dashboard-stat-card green-gradient">
              <div className="stat-icon">📈</div>
              <div className="stat-label">Total Income</div>
              <div className="stat-value">₹{overview.totalIncome.toLocaleString()}</div>
              <div className="stat-change positive">+8%</div>
            </div>
            <div className="dashboard-stat-card red-gradient">
              <div className="stat-icon">📉</div>
              <div className="stat-label">Total Expenses</div>
              <div className="stat-value">₹{overview.totalExpense.toLocaleString()}</div>
              <div className="stat-change negative">+5%</div>
            </div>
            <div className="dashboard-stat-card cyan-gradient">
              <div className="stat-icon">🎯</div>
              <div className="stat-label">Available to Save</div>
              <div className="stat-value">₹{(overview.totalIncome - overview.totalExpense).toLocaleString()}</div>
              <div className="stat-change">60% of income</div>
            </div>
            <div className="dashboard-stat-card streak-gradient">
              <div className="stat-icon">🔥</div>
              <div className="stat-label">Streak Days</div>
              <div className="stat-value">21</div>
              <div className="stat-change">Keep going!</div>
            </div>
          </div>
        )}

        {/* Charts and Analytics Row */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="dashboard-card">
            <div className="card-header">
              <h3>📊 Income vs Expenses</h3>
              <div className="chart-tabs">
                <button className="chart-tab active">1M</button>
                <button className="chart-tab">3M</button>
                <button className="chart-tab">6M</button>
                <button className="chart-tab">1Y</button>
              </div>
            </div>
            <div className="chart-placeholder">
              <div className="chart-bar income">Income</div>
              <div className="chart-bar expense">Expenses</div>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-header">
              <h3>🎨 Category-wise Spending</h3>
            </div>
            <div className="category-breakdown">
              <div className="category-item">
                <div className="category-name">Food</div>
                <div className="category-pct">32%</div>
              </div>
              <div className="category-item">
                <div className="category-name">Travel</div>
                <div className="category-pct">24%</div>
              </div>
              <div className="category-item">
                <div className="category-name">Shopping</div>
                <div className="category-pct">18%</div>
              </div>
              <div className="category-item">
                <div className="category-name">Bills</div>
                <div className="category-pct">14%</div>
              </div>
              <div className="category-item">
                <div className="category-name">Others</div>
                <div className="category-pct">12%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Section - Health, Mood, Transactions */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          {/* Health Score */}
          {health && (
            <div className="dashboard-card">
              <div className="card-header">
                <h3>💚 Financial Health Score</h3>
              </div>
              <div className="health-circle">
                <svg viewBox="0 0 100 100" className="health-svg">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#2d3748" strokeWidth="8" />
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#10b981" strokeWidth="8"
                    strokeDasharray={`${health.score * 2.83} 283`}
                    transform="rotate(-90 50 50)" />
                </svg>
                <div className="health-text">
                  <div className="health-score">{health.score}</div>
                  <div className="health-label">/100</div>
                </div>
              </div>
              <p className="health-status">You're doing well with your finances!</p>
              <button onClick={() => navigate('/health')} className="btn-view-details">View Details →</button>
            </div>
          )}

          {/* Mood Tracker */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3>😊 Money Mood Tracker</h3>
              <span className="text-xs text-gray-400">This Month</span>
            </div>
            <div className="mood-grid">
              <div className="mood-item">
                <div className="mood-emoji">😊</div>
                <div className="mood-label">Happy</div>
                <div className="mood-pct">35%</div>
              </div>
              <div className="mood-item">
                <div className="mood-emoji">😌</div>
                <div className="mood-label">Calm</div>
                <div className="mood-pct">40%</div>
              </div>
              <div className="mood-item">
                <div className="mood-emoji">😰</div>
                <div className="mood-label">Stressed</div>
                <div className="mood-pct">15%</div>
              </div>
              <div className="mood-item">
                <div className="mood-emoji">😴</div>
                <div className="mood-label">Bored</div>
                <div className="mood-pct">8%</div>
              </div>
            </div>
            <p className="mood-insight text-sm text-gray-400 mt-4">You're mostly happy while spending! 😊</p>
          </div>

          {/* Recent Transactions */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3>🔄 Recent Transactions</h3>
              <button onClick={() => navigate('/analytics')} className="text-xs text-purple-400">View All →</button>
            </div>
            <div className="transactions-list">
              <div className="transaction-item">
                <div className="tx-icon">🍕</div>
                <div className="tx-details">
                  <div className="tx-name">Domino's Pizza</div>
                  <div className="tx-category">Food - Today</div>
                </div>
                <div className="tx-amount negative">-₹450</div>
              </div>
              <div className="transaction-item">
                <div className="tx-icon">💰</div>
                <div className="tx-details">
                  <div className="tx-name">Salary Credit</div>
                  <div className="tx-category">Income - Yesterday</div>
                </div>
                <div className="tx-amount positive">+₹50,000</div>
              </div>
              <div className="transaction-item">
                <div className="tx-icon">🛒</div>
                <div className="tx-details">
                  <div className="tx-name">Amazon Shopping</div>
                  <div className="tx-category">Shopping - 2 days ago</div>
                </div>
                <div className="tx-amount negative">-₹1,299</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Action Cards */}
        <div className="mb-8">
          <h3 className="text-lg font-bold mb-4">⚡ Quick Actions</h3>
          <div className="grid grid-cols-6 gap-4">
            <div className="action-card" onClick={() => navigate('/diary')}>
              <div className="action-icon">📔</div>
              <div className="action-label">Daily Money<br/>Diary</div>
            </div>
            <div className="action-card" onClick={() => navigate('/challenges')}>
              <div className="action-icon">🎮</div>
              <div className="action-label">Expense<br/>Simulator</div>
            </div>
            <div className="action-card" onClick={() => navigate('/nobuy')}>
              <div className="action-icon">🚫</div>
              <div className="action-label">No-Buy List</div>
            </div>
            <div className="action-card" onClick={() => navigate('/regret')}>
              <div className="action-icon">😔</div>
              <div className="action-label">Regret<br/>Spending</div>
            </div>
            <div className="action-card" onClick={() => navigate('/subscriptions')}>
              <div className="action-icon">📺</div>
              <div className="action-label">Financial<br/>Calendar</div>
            </div>
            <div className="action-card" onClick={() => navigate('/goals')}>
              <div className="action-icon">🛍️</div>
              <div className="action-label">Purchase<br/>Helper</div>
            </div>
          </div>
        </div>

        {/* Year's Recap */}
        <div className="dashboard-card recap-card">
          <div className="card-header">
            <h3>🎁 This Year's Recap</h3>
          </div>
          <div className="recap-content">
            <div className="recap-stat">
              <div className="recap-icon">💸</div>
              <div className="recap-info">
                <div className="recap-label">Total Spend</div>
                <div className="recap-value">₹1,62,000</div>
              </div>
            </div>
            <div className="recap-stat">
              <div className="recap-icon">📊</div>
              <div className="recap-info">
                <div className="recap-label">Average Per Month</div>
                <div className="recap-value">₹13,500</div>
              </div>
            </div>
            <div className="recap-stat">
              <div className="recap-icon">🏆</div>
              <div className="recap-info">
                <div className="recap-label">Biggest Category</div>
                <div className="recap-value">Food (₹52K)</div>
              </div>
            </div>
          </div>
          <button className="btn-view-recap">View Money Wrapped! 🎉</button>
        </div>
      </div>
    </div>
  )
}
