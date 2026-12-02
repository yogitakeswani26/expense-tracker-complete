import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { analyticsAPI } from '../api/analytics'
import { expensesAPI } from '../api/expenses'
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
      const resOverview = await analyticsAPI.getOverview().catch(() => ({ overview: { totalIncome: 0, totalExpense: 0 } }))
      setOverview(resOverview.overview)
    } catch (err) {
      console.error('Dashboard load error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-900">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
        </div>
      </div>
    )
  }

  const userName = user?.name || 'User'
  const balance = (overview?.totalIncome || 0) - (overview?.totalExpense || 0)
  const savingsRate = overview?.totalIncome ? Math.round((balance / overview.totalIncome) * 100) : 0

  return (
    <div className="flex min-h-screen bg-slate-900">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto w-full">

          {/* Header */}
          <div className="mb-10">
            <h1 className="text-5xl font-black text-white mb-2">Good morning, {userName.split(' ')[0]}! 👋</h1>
            <p className="text-lg text-gray-400">Welcome back to your financial hub</p>
          </div>

          {/* Stats Grid - 2x2 on mobile, 4 on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            {/* Total Balance */}
            <div className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border border-purple-500/30 rounded-2xl p-6 backdrop-blur">
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl">💰</span>
                <span className="text-xs font-bold px-2 py-1 rounded bg-green-900/40 text-green-300">+12%</span>
              </div>
              <p className="text-gray-400 text-xs font-semibold uppercase mb-1">Balance</p>
              <p className="text-3xl font-bold text-white mb-1">₹{balance.toLocaleString('en-IN')}</p>
              <p className="text-xs text-gray-500">From last month</p>
            </div>

            {/* Total Income */}
            <div className="bg-gradient-to-br from-green-900/50 to-green-800/30 border border-green-500/30 rounded-2xl p-6 backdrop-blur">
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl">📈</span>
                <span className="text-xs font-bold px-2 py-1 rounded bg-green-900/40 text-green-300">+8%</span>
              </div>
              <p className="text-gray-400 text-xs font-semibold uppercase mb-1">Income</p>
              <p className="text-3xl font-bold text-white mb-1">₹{(overview?.totalIncome || 0).toLocaleString('en-IN')}</p>
              <p className="text-xs text-gray-500">Total earned</p>
            </div>

            {/* Total Expenses */}
            <div className="bg-gradient-to-br from-red-900/50 to-red-800/30 border border-red-500/30 rounded-2xl p-6 backdrop-blur">
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl">📉</span>
                <span className="text-xs font-bold px-2 py-1 rounded bg-red-900/40 text-red-300">+5%</span>
              </div>
              <p className="text-gray-400 text-xs font-semibold uppercase mb-1">Expenses</p>
              <p className="text-3xl font-bold text-white mb-1">₹{(overview?.totalExpense || 0).toLocaleString('en-IN')}</p>
              <p className="text-xs text-gray-500">Total spent</p>
            </div>

            {/* Savings Rate */}
            <div className="bg-gradient-to-br from-blue-900/50 to-blue-800/30 border border-blue-500/30 rounded-2xl p-6 backdrop-blur">
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl">🎯</span>
                <span className="text-xs font-bold px-2 py-1 rounded bg-blue-900/40 text-blue-300">{savingsRate}%</span>
              </div>
              <p className="text-gray-400 text-xs font-semibold uppercase mb-1">Savings Rate</p>
              <p className="text-3xl font-bold text-white mb-1">{savingsRate}%</p>
              <p className="text-xs text-gray-500">Of your income</p>
            </div>
          </div>

          {/* Quick Access - 6 items grid */}
          <div className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-5">Quick Access</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { icon: '📔', label: 'Money Diary', path: '/diary' },
                { icon: '🎯', label: 'Goals', path: '/goals' },
                { icon: '📊', label: 'Analytics', path: '/analytics' },
                { icon: '😊', label: 'Mood', path: '/mood' },
                { icon: '🏆', label: 'Challenges', path: '/challenges' },
                { icon: '💚', label: 'Health', path: '/health' },
              ].map((item, i) => (
                <button
                  key={i}
                  onClick={() => navigate(item.path)}
                  className="bg-white/8 hover:bg-white/15 border border-white/10 rounded-xl p-4 text-center transition-all hover:shadow-lg hover:-translate-y-0.5 group"
                >
                  <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{item.icon}</div>
                  <div className="text-xs font-semibold text-white whitespace-normal">{item.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Features - 3 items grid */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-5">Premium Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                { icon: '📺', title: 'Subscriptions', desc: 'Track recurring payments', path: '/subscriptions' },
                { icon: '🛍️', title: 'No-Buy List', desc: 'Manage your wishlist', path: '/nobuy' },
                { icon: '😔', title: 'Regret Tracker', desc: 'Learn from spending', path: '/regret' },
              ].map((item, i) => (
                <button
                  key={i}
                  onClick={() => navigate(item.path)}
                  className="bg-white/8 hover:bg-white/12 border border-white/10 rounded-xl p-6 text-left transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <h3 className="text-lg font-bold text-white mb-1">{item.title}</h3>
                  <p className="text-sm text-gray-400 mb-3">{item.desc}</p>
                  <span className="text-xs font-semibold text-purple-300 hover:text-purple-200">Explore →</span>
                </button>
              ))}
            </div>
          </div>

          <div className="h-10"></div>
        </div>
      </div>
    </div>
  )
}
