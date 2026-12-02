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
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadData()
  }, [isAuthenticated, navigate])

  const loadData = async () => {
    setLoading(true)
    try {
      const resOverview = await analyticsAPI.getOverview()
      setOverview(resOverview.overview)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-gray-400 animate-pulse">Loading your finances...</div>
        </div>
      </div>
    )
  }

  const userName = user?.name || 'User'

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">

          {/* Header */}
          <div className="mb-12">
            <h1 className="text-5xl font-bold text-white mb-3">Good morning, {userName.split(' ')[0]}! 👋</h1>
            <p className="text-xl text-gray-400">Track your finances, achieve your goals</p>
          </div>

          {/* Top Stats - 4 Column Clean Layout */}
          {overview && (
            <div className="grid grid-cols-4 gap-6 mb-12">
              <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border border-purple-500/20 rounded-2xl p-8 backdrop-blur-sm hover:border-purple-500/40 transition">
                <div className="text-purple-400 text-sm font-semibold mb-3">TOTAL BALANCE</div>
                <div className="text-4xl font-bold text-white mb-2">₹{overview.totalIncome.toLocaleString()}</div>
                <div className="text-sm text-green-400">+12% from last month</div>
              </div>

              <div className="bg-gradient-to-br from-green-900/40 to-green-800/20 border border-green-500/20 rounded-2xl p-8 backdrop-blur-sm hover:border-green-500/40 transition">
                <div className="text-green-400 text-sm font-semibold mb-3">TOTAL INCOME</div>
                <div className="text-4xl font-bold text-white mb-2">₹{overview.totalIncome.toLocaleString()}</div>
                <div className="text-sm text-green-400">+8% from last month</div>
              </div>

              <div className="bg-gradient-to-br from-red-900/40 to-red-800/20 border border-red-500/20 rounded-2xl p-8 backdrop-blur-sm hover:border-red-500/40 transition">
                <div className="text-red-400 text-sm font-semibold mb-3">TOTAL EXPENSES</div>
                <div className="text-4xl font-bold text-white mb-2">₹{overview.totalExpense.toLocaleString()}</div>
                <div className="text-sm text-red-400">+5% from last month</div>
              </div>

              <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-500/20 rounded-2xl p-8 backdrop-blur-sm hover:border-blue-500/40 transition">
                <div className="text-blue-400 text-sm font-semibold mb-3">AVAILABLE TO SAVE</div>
                <div className="text-4xl font-bold text-white mb-2">₹{(overview.totalIncome - overview.totalExpense).toLocaleString()}</div>
                <div className="text-sm text-blue-400">60% of your income</div>
              </div>
            </div>
          )}

          {/* Quick Navigation */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-6">Quick Access</h2>
            <div className="grid grid-cols-6 gap-4">
              {[
                { icon: '📔', label: 'Money Diary', path: '/diary' },
                { icon: '🎯', label: 'Savings Goals', path: '/goals' },
                { icon: '📊', label: 'Analytics', path: '/analytics' },
                { icon: '😊', label: 'Mood Tracker', path: '/mood' },
                { icon: '🏆', label: 'Challenges', path: '/challenges' },
                { icon: '💚', label: 'Health Score', path: '/health' },
              ].map(item => (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl p-6 text-center transition group"
                >
                  <div className="text-3xl mb-3 group-hover:scale-110 transition">{ item.icon}</div>
                  <div className="text-sm text-gray-300">{item.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Features Grid */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">More Features</h2>
            <div className="grid grid-cols-3 gap-6">
              {[
                { icon: '📺', title: 'Subscriptions', desc: 'Track recurring payments' },
                { icon: '🛍️', title: 'No-Buy List', desc: 'Manage your wishlist' },
                { icon: '😔', title: 'Regret Tracker', desc: 'Learn from spending' },
              ].map((item, i) => (
                <div key={i} className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-8 transition">
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-gray-400 text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
