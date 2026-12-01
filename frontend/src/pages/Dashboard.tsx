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
  const { isAuthenticated } = useAuthStore()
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
      <div className="flex gap-6 min-h-screen bg-gray-900">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex gap-6 min-h-screen bg-gray-900 p-6">
      <Sidebar />

      <div className="main-content flex-1">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Good Morning! 👋</h1>
          <p className="text-gray-400">Here's your financial snapshot for this month</p>
        </div>

        {/* Top Stats */}
        {overview && (
          <div className="grid grid-cols-4 gap-4 mb-8 animate-fadeIn">
            <div className="stat-card">
              <div className="stat-label">Total Balance</div>
              <div className="stat-value">₹{overview.totalIncome.toLocaleString()}</div>
              <div className="stat-trend">+8% from last month</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Income</div>
              <div className="stat-value" style={{ color: '#10b981' }}>₹{overview.totalIncome.toLocaleString()}</div>
              <div className="stat-trend">+8% from last month</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Expenses</div>
              <div className="stat-value" style={{ color: '#ef4444' }}>₹{overview.totalExpense.toLocaleString()}</div>
              <div className="stat-trend">+5% from last month</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Available to Save</div>
              <div className="stat-value">₹{(overview.totalIncome - overview.totalExpense).toLocaleString()}</div>
              <div className="stat-trend">60% of income</div>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          {/* Subscriptions Summary */}
          {subs && (
            <div className="card">
              <h3 className="text-lg font-bold mb-4">📺 Subscriptions</h3>
              <div className="stat-card mb-4">
                <span className="stat-label">Monthly Cost</span>
                <div className="stat-value">₹{subs.monthlyCost?.toLocaleString()}</div>
              </div>
              <button onClick={() => navigate('/subscriptions')} className="btn btn-primary w-full">View All</button>
            </div>
          )}

          {/* Goals Summary */}
          {goals.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-bold mb-4">🎯 Savings Goals</h3>
              {goals.slice(0, 2).map((goal) => (
                <div key={goal._id} className="mb-3">
                  <div className="text-sm font-semibold mb-1">{goal.name}</div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)}%` }}></div>
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{((goal.currentAmount / goal.targetAmount) * 100).toFixed(0)}% complete</div>
                </div>
              ))}
              <button onClick={() => navigate('/goals')} className="btn btn-primary w-full mt-4">View All</button>
            </div>
          )}

          {/* Challenge Summary */}
          {active && (
            <div className="card">
              <h3 className="text-lg font-bold mb-4">🏆 Active Challenge</h3>
              <div className="stat-card mb-4">
                <span className="stat-label">{active.duration} Days</span>
                <div className="stat-value" style={{ color: '#06b6d4' }}>{active.daysCompleted}</div>
              </div>
              <div className="progress-bar mb-4">
                <div className="progress-fill" style={{ width: `${(active.daysCompleted / active.duration) * 100}%` }}></div>
              </div>
              <button onClick={() => navigate('/challenges')} className="btn btn-primary w-full">View Challenges</button>
            </div>
          )}
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-3 gap-6">
          {/* Financial Health */}
          {health && (
            <div className="card">
              <h3 className="text-lg font-bold mb-4">💚 Financial Health Score</h3>
              <div className="stat-card">
                <span className="stat-label">Overall Score</span>
                <div className="stat-value" style={{ color: health.score > 70 ? '#10b981' : '#f59e0b' }}>
                  {health.score}/100
                </div>
              </div>
              <button onClick={() => navigate('/health')} className="btn btn-primary w-full mt-4">View Details</button>
            </div>
          )}

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-bold mb-4">⚡ Quick Actions</h3>
            <div className="space-y-2">
              <button onClick={() => navigate('/mood')} className="btn btn-secondary w-full text-left justify-start">😊 Log Mood</button>
              <button onClick={() => navigate('/diary')} className="btn btn-secondary w-full text-left justify-start">📔 Diary Entry</button>
              <button onClick={() => navigate('/nobuy')} className="btn btn-secondary w-full text-left justify-start">🛍️ Wishlist</button>
            </div>
          </div>

          {/* Features */}
          <div className="card">
            <h3 className="text-lg font-bold mb-4">🎯 More Features</h3>
            <div className="space-y-2 text-sm text-gray-400">
              <p>✅ Expense Tracking</p>
              <p>✅ Budget Management</p>
              <p>✅ Spending Analytics</p>
              <p>✅ Regret Tracking</p>
              <p>✅ And Much More!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
