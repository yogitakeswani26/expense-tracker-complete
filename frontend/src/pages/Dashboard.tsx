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
    else load()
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
    return (
      <div className="flex h-screen bg-slate-950">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    )
  }

  const fname = user?.name?.split(' ')[0] || 'User'
  const income = data?.totalIncome || 0
  const expense = data?.totalExpense || 0
  const balance = income - expense
  const saveRate = income > 0 ? Math.round((balance / income) * 100) : 0

  return (
    <div className="flex h-screen bg-slate-950">
      <Sidebar />
      <div className="flex-1 overflow-y-auto ml-56">
        <div className="p-8 max-w-6xl">

          <div className="mb-12">
            <h1 className="text-5xl font-black text-white">Hey, {fname}! 👋</h1>
            <p className="text-gray-400 mt-2">Your financial snapshot</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-500/30 rounded-2xl p-6">
              <div className="text-3xl mb-3">💰</div>
              <p className="text-xs text-gray-400 uppercase font-bold mb-2">Balance</p>
              <p className="text-3xl font-bold text-white">₹{balance.toLocaleString('en-IN')}</p>
              <p className="text-xs text-gray-500 mt-2">Available to manage</p>
            </div>

            <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 border border-green-500/30 rounded-2xl p-6">
              <div className="text-3xl mb-3">📈</div>
              <p className="text-xs text-gray-400 uppercase font-bold mb-2">Income</p>
              <p className="text-3xl font-bold text-white">₹{income.toLocaleString('en-IN')}</p>
              <p className="text-xs text-gray-500 mt-2">Total received</p>
            </div>

            <div className="bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-500/30 rounded-2xl p-6">
              <div className="text-3xl mb-3">📉</div>
              <p className="text-xs text-gray-400 uppercase font-bold mb-2">Expenses</p>
              <p className="text-3xl font-bold text-white">₹{expense.toLocaleString('en-IN')}</p>
              <p className="text-xs text-gray-500 mt-2">Total spent</p>
            </div>

            <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30 rounded-2xl p-6">
              <div className="text-3xl mb-3">🎯</div>
              <p className="text-xs text-gray-400 uppercase font-bold mb-2">Savings</p>
              <p className="text-3xl font-bold text-white">{saveRate}%</p>
              <p className="text-xs text-gray-500 mt-2">Of income saved</p>
            </div>
          </div>

          <div className="mb-12">
            <h2 className="text-xl font-bold text-white mb-5">Core Features</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { e: '📔', n: 'Money Diary', p: '/diary', d: 'Track daily spending' },
                { e: '🎯', n: 'Savings Goals', p: '/savings-goals', d: 'Set & achieve targets' },
                { e: '📊', n: 'Analytics', p: '/analytics', d: 'View trends' },
                { e: '😊', n: 'Mood Tracker', p: '/mood', d: 'Log your mood' },
              ].map((f, i) => (
                <button key={i} onClick={() => navigate(f.p)} className="text-left p-6 bg-white/5 hover:bg-white/12 border border-white/15 hover:border-white/30 rounded-2xl transition-all hover:shadow-xl hover:-translate-y-1 group active:scale-95">
                  <div className="text-5xl mb-4 group-hover:scale-125 transition-transform duration-200">{f.e}</div>
                  <p className="font-bold text-white text-base mb-1">{f.n}</p>
                  <p className="text-xs text-gray-400">{f.d}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-12">
            <h2 className="text-xl font-bold text-white mb-5">Advanced Features</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { e: '🏆', n: 'Challenges', p: '/challenges', d: 'Spending challenges' },
                { e: '💚', n: 'Health Score', p: '/health', d: 'Financial health' },
                { e: '📺', n: 'Subscriptions', p: '/subscriptions', d: 'Manage subscriptions' },
                { e: '🛍️', n: 'No-Buy List', p: '/nobuy', d: 'Wishlist manager' },
              ].map((f, i) => (
                <button key={i} onClick={() => navigate(f.p)} className="text-left p-6 bg-white/5 hover:bg-white/12 border border-white/15 hover:border-white/30 rounded-2xl transition-all hover:shadow-xl hover:-translate-y-1 group active:scale-95">
                  <div className="text-5xl mb-4 group-hover:scale-125 transition-transform duration-200">{f.e}</div>
                  <p className="font-bold text-white text-base mb-1">{f.n}</p>
                  <p className="text-xs text-gray-400">{f.d}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-20">
            <h2 className="text-xl font-bold text-white mb-5">Insights & More</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <button onClick={() => navigate('/regret')} className="text-left p-6 bg-gradient-to-br from-orange-500/15 to-orange-600/10 border border-orange-500/30 rounded-2xl hover:shadow-xl transition-all hover:-translate-y-1 group active:scale-95">
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">😔</div>
                <p className="font-bold text-white text-base">Regret Tracker</p>
                <p className="text-xs text-gray-400 mt-2">Learn from impulse buys</p>
              </button>

              <button onClick={() => navigate('/budgets')} className="text-left p-6 bg-gradient-to-br from-indigo-500/15 to-indigo-600/10 border border-indigo-500/30 rounded-2xl hover:shadow-xl transition-all hover:-translate-y-1 group active:scale-95">
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">💳</div>
                <p className="font-bold text-white text-base">Budget Planning</p>
                <p className="text-xs text-gray-400 mt-2">Set spending limits</p>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
