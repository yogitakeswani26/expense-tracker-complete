import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { analyticsAPI } from '../api/analytics'
import { useAuthStore } from '../store/authStore'

export default function Dashboard() {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else {
      window.scrollTo(0, 0)
      document.documentElement.scrollLeft = 0
      document.body.scrollLeft = 0
      load()
    }
  }, [isAuthenticated, navigate])

  const load = async () => {
    try {
      const res = await analyticsAPI.getOverview().catch(() => ({ overview: { totalIncome: 0, totalExpense: 0 } }))
      setData(res.overview || { totalIncome: 0, totalExpense: 0 })
    } catch (e) {
      console.error(e)
      setData({ totalIncome: 0, totalExpense: 0 })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex h-screen bg-slate-950"><Sidebar /><div className="flex-1 flex items-center justify-center"><div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div></div></div>
  }

  const fname = user?.name?.split(' ')[0] || 'User'
  const income = data?.totalIncome || 0
  const expense = data?.totalExpense || 0
  const balance = income - expense
  const saveRate = income > 0 ? Math.round((balance / income) * 100) : 0

  const categories = [
    { name: 'Food', value: expense * 0.25, color: '#ef4444' },
    { name: 'Transport', value: expense * 0.15, color: '#f97316' },
    { name: 'Shopping', value: expense * 0.35, color: '#ec4899' },
    { name: 'Entertainment', value: expense * 0.15, color: '#8b5cf6' },
    { name: 'Other', value: expense * 0.1, color: '#6366f1' },
  ]

  const totalCat = categories.reduce((s, c) => s + c.value, 0)
  const catPercent = categories.map(c => ({
    ...c,
    percent: totalCat > 0 ? Math.round((c.value / totalCat) * 100) : 0
  }))

  return (
    <div className="flex h-screen bg-slate-950 w-screen max-w-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 overflow-y-auto overflow-x-hidden h-screen">
        <div className="w-full p-8 max-w-full">

          {/* Header */}
          <div className="mb-10">
            <h1 className="text-5xl font-black text-white mb-2">Welcome back, {fname}! 👋</h1>
            <p className="text-gray-400">Your complete financial overview</p>
          </div>

          {/* Overview Cards - 4 metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            <div className="bg-gradient-to-br from-purple-900/40 via-purple-800/20 to-purple-700/10 border border-purple-500/30 rounded-3xl p-6 backdrop-blur-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="text-4xl">💰</div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-green-900/30 text-green-300">+12%</span>
              </div>
              <p className="text-gray-400 text-xs uppercase tracking-wide font-semibold mb-2">Balance</p>
              <h3 className="text-4xl font-black text-white">₹{balance.toLocaleString('en-IN')}</h3>
              <p className="text-xs text-gray-500 mt-3">Available to manage</p>
            </div>

            <div className="bg-gradient-to-br from-green-900/40 via-green-800/20 to-green-700/10 border border-green-500/30 rounded-3xl p-6 backdrop-blur-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="text-4xl">📈</div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-green-900/30 text-green-300">+8%</span>
              </div>
              <p className="text-gray-400 text-xs uppercase tracking-wide font-semibold mb-2">Income</p>
              <h3 className="text-4xl font-black text-white">₹{income.toLocaleString('en-IN')}</h3>
              <p className="text-xs text-gray-500 mt-3">This month earned</p>
            </div>

            <div className="bg-gradient-to-br from-red-900/40 via-red-800/20 to-red-700/10 border border-red-500/30 rounded-3xl p-6 backdrop-blur-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="text-4xl">📉</div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-900/30 text-red-300">+5%</span>
              </div>
              <p className="text-gray-400 text-xs uppercase tracking-wide font-semibold mb-2">Expenses</p>
              <h3 className="text-4xl font-black text-white">₹{expense.toLocaleString('en-IN')}</h3>
              <p className="text-xs text-gray-500 mt-3">This month spent</p>
            </div>

            <div className="bg-gradient-to-br from-blue-900/40 via-blue-800/20 to-blue-700/10 border border-blue-500/30 rounded-3xl p-6 backdrop-blur-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="text-4xl">🎯</div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-900/30 text-blue-300">{saveRate}%</span>
              </div>
              <p className="text-gray-400 text-xs uppercase tracking-wide font-semibold mb-2">Savings Rate</p>
              <h3 className="text-4xl font-black text-white">{saveRate}%</h3>
              <p className="text-xs text-gray-500 mt-3">Of your income</p>
            </div>
          </div>

          {/* Charts & Insights Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
            {/* Category Breakdown */}
            <div className="lg:col-span-1 bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-sm">
              <h2 className="text-lg font-bold text-white mb-6">Spending by Category</h2>
              <div className="space-y-4">
                {catPercent.map((cat, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-semibold text-white">{cat.name}</p>
                      <span className="text-xs font-bold text-gray-400">₹{cat.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${cat.percent}%`, backgroundColor: cat.color }}></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{cat.percent}%</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Health */}
            <div className="lg:col-span-1 bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-sm">
              <h2 className="text-lg font-bold text-white mb-6">Financial Health</h2>
              <div className="flex flex-col items-center justify-center py-4">
                <div className="relative w-32 h-32 mb-6">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8"/>
                    <circle cx="60" cy="60" r="54" fill="none" stroke="#8b5cf6" strokeWidth="8" strokeDasharray={`${Math.min(saveRate * 3.4, 339.3)} 339.3`} strokeLinecap="round"/>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-3xl font-black text-white">{Math.min(saveRate, 100)}</p>
                    <p className="text-xs text-gray-400">Score</p>
                  </div>
                </div>
                <p className="text-center text-xs text-gray-400 mb-4">
                  {saveRate > 50 ? '💪 Strong' : saveRate > 30 ? '📈 Growing' : '⚠️ Needs Work'}
                </p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="lg:col-span-1 bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-sm">
              <h2 className="text-lg font-bold text-white mb-6">Quick Stats</h2>
              <div className="space-y-5">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-500/10 to-purple-600/5 rounded-xl border border-purple-500/20">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Monthly Average</p>
                    <p className="text-lg font-bold text-white">₹{(expense / 30).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                  </div>
                  <div className="text-2xl">📊</div>
                </div>
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/10 to-green-600/5 rounded-xl border border-green-500/20">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Days Left</p>
                    <p className="text-lg font-bold text-white">28 days</p>
                  </div>
                  <div className="text-2xl">📅</div>
                </div>
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-500/10 to-orange-600/5 rounded-xl border border-orange-500/20">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Budget Used</p>
                    <p className="text-lg font-bold text-white">67%</p>
                  </div>
                  <div className="text-2xl">💳</div>
                </div>
              </div>
            </div>
          </div>

          {/* Features Grid - 8 Features */}
          <div className="mb-10">
            <h2 className="text-xl font-bold text-white mb-6">Core & Advanced Features</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { e: '📔', n: 'Money Diary', p: '/diary', d: 'Daily spending log' },
                { e: '🎯', n: 'Savings Goals', p: '/savings-goals', d: 'Goal tracking' },
                { e: '📊', n: 'Analytics', p: '/analytics', d: 'Trend analysis' },
                { e: '😊', n: 'Mood Tracker', p: '/mood', d: 'Mood tracking' },
                { e: '🏆', n: 'Challenges', p: '/challenges', d: 'Spending goals' },
                { e: '💚', n: 'Health Score', p: '/health', d: 'Financial wellness' },
                { e: '📺', n: 'Subscriptions', p: '/subscriptions', d: 'Manage subs' },
                { e: '🛍️', n: 'No-Buy List', p: '/nobuy', d: 'Wishlist' },
              ].map((f, i) => (
                <button key={i} onClick={() => navigate(f.p)} className="text-left p-5 bg-white/5 hover:bg-white/12 border border-white/15 hover:border-white/30 rounded-2xl transition-all duration-200 hover:shadow-xl hover:-translate-y-1 active:scale-95 group">
                  <div className="text-5xl mb-3 group-hover:scale-125 transition-transform duration-300">{f.e}</div>
                  <p className="font-bold text-white text-sm mb-1">{f.n}</p>
                  <p className="text-xs text-gray-500">{f.d}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Insights Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
            <button onClick={() => navigate('/regret')} className="text-left p-6 bg-gradient-to-br from-orange-900/30 to-orange-800/10 border border-orange-500/30 rounded-2xl hover:shadow-xl transition-all hover:-translate-y-1 active:scale-95 group">
              <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">😔</div>
              <p className="font-bold text-white text-base">Regret Tracker</p>
              <p className="text-xs text-gray-400 mt-2">Learn from impulse buys</p>
            </button>

            <button onClick={() => navigate('/budgets')} className="text-left p-6 bg-gradient-to-br from-indigo-900/30 to-indigo-800/10 border border-indigo-500/30 rounded-2xl hover:shadow-xl transition-all hover:-translate-y-1 active:scale-95 group">
              <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">💳</div>
              <p className="font-bold text-white text-base">Budget Planning</p>
              <p className="text-xs text-gray-400 mt-2">Set spending limits</p>
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
