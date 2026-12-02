import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { analyticsAPI } from '../api/analytics'
import { expensesAPI } from '../api/expenses'
import { useAuthStore } from '../store/authStore'

interface RecentTransaction {
  _id?: string
  id?: string
  description?: string
  name?: string
  amount: number
  category: string
  type: 'income' | 'expense'
  date: string
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()
  const [overview, setOverview] = useState<any>(null)
  const [transactions, setTransactions] = useState<RecentTransaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadData()
  }, [isAuthenticated, navigate])

  const loadData = async () => {
    setLoading(true)
    try {
      const [resOverview, resTransactions] = await Promise.all([
        analyticsAPI.getOverview().catch(() => ({ overview: { totalIncome: 0, totalExpense: 0 } })),
        expensesAPI.getAll().catch(() => [])
      ])

      setOverview(resOverview.overview)

      // Get last 5 transactions
      const recent = (resTransactions || []).slice(0, 5).map((tx: any) => ({
        id: tx._id || tx.id,
        description: tx.description || tx.name || 'Transaction',
        amount: tx.amount || 0,
        category: tx.category || 'Uncategorized',
        type: tx.type || 'expense',
        date: tx.date || new Date().toISOString()
      })) as RecentTransaction[]
      setTransactions(recent)
    } catch (err) {
      console.error('Dashboard load error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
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

  const statCards = [
    {
      icon: '💰',
      label: 'Total Balance',
      value: `₹${balance.toLocaleString()}`,
      change: '+12%',
      trend: 'up',
      color: 'from-purple-900/40 to-purple-800/20 border-purple-500/20 text-purple-400'
    },
    {
      icon: '📈',
      label: 'Total Income',
      value: `₹${(overview?.totalIncome || 0).toLocaleString()}`,
      change: '+8%',
      trend: 'up',
      color: 'from-green-900/40 to-green-800/20 border-green-500/20 text-green-400'
    },
    {
      icon: '📉',
      label: 'Total Expenses',
      value: `₹${(overview?.totalExpense || 0).toLocaleString()}`,
      change: '+5%',
      trend: 'down',
      color: 'from-red-900/40 to-red-800/20 border-red-500/20 text-red-400'
    },
    {
      icon: '🎯',
      label: 'Savings Rate',
      value: `${savingsRate}%`,
      change: 'of income',
      trend: 'up',
      color: 'from-blue-900/40 to-blue-800/20 border-blue-500/20 text-blue-400'
    }
  ]

  const quickActions = [
    { icon: '📔', label: 'Money Diary', path: '/diary' },
    { icon: '🎯', label: 'Savings Goals', path: '/goals' },
    { icon: '📊', label: 'Analytics', path: '/analytics' },
    { icon: '😊', label: 'Mood Tracker', path: '/mood' },
    { icon: '🏆', label: 'Challenges', path: '/challenges' },
    { icon: '💚', label: 'Health Score', path: '/health' }
  ]

  const moreFeatures = [
    { icon: '📺', title: 'Subscriptions', desc: 'Track recurring payments', path: '/subscriptions' },
    { icon: '🛍️', title: 'No-Buy List', desc: 'Manage your wishlist', path: '/nobuy' },
    { icon: '😔', title: 'Regret Tracker', desc: 'Learn from spending', path: '/regret' }
  ]

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">

          {/* Header Section */}
          <div className="mb-12 animate-fadeIn">
            <h1 className="text-5xl font-black text-white mb-2">Good morning, {userName.split(' ')[0]}! 👋</h1>
            <p className="text-lg text-gray-400">Welcome back to your financial hub</p>
          </div>

          {/* Stats Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            {statCards.map((card, idx) => (
              <div
                key={idx}
                className={`bg-gradient-to-br ${card.color} border rounded-2xl p-6 backdrop-blur-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer group`}
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="text-3xl">{card.icon}</span>
                  <span className={`text-xs font-bold px-2 py-1 rounded ${card.trend === 'up' ? 'text-green-300 bg-green-900/30' : 'text-red-300 bg-red-900/30'}`}>
                    {card.change}
                  </span>
                </div>
                <p className="text-gray-400 text-xs uppercase tracking-wider font-semibold mb-2">{card.label}</p>
                <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">{card.value}</p>
              </div>
            ))}
          </div>

          {/* Quick Actions Section */}
          <div className="mb-12 animate-slideIn">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Quick Access</h2>
              <span className="text-xs text-gray-500">6 shortcuts</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {quickActions.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => navigate(item.path)}
                  className="group relative bg-white/5 hover:bg-white/15 border border-white/10 hover:border-white/30 rounded-xl p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-blue-500/0 group-hover:from-purple-500/10 group-hover:to-blue-500/10 rounded-xl transition-all"></div>
                  <div className="relative z-10">
                    <div className="text-4xl mb-3 group-hover:scale-125 transition-transform duration-300">{item.icon}</div>
                    <div className="text-sm font-semibold text-white">{item.label}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Transactions */}
          {transactions.length > 0 && (
            <div className="mb-12 animate-fadeIn">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Recent Activity</h2>
                <button onClick={() => navigate('/transactions')} className="text-purple-400 hover:text-purple-300 text-sm font-semibold">View All →</button>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm">
                {transactions.map((tx, idx) => (
                  <div key={idx} className="flex justify-between items-center p-4 border-b border-white/5 hover:bg-white/5 transition-colors last:border-0">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="text-2xl">{tx.type === 'income' ? '📥' : '📤'}</div>
                      <div className="flex-1">
                        <p className="text-white font-semibold">{tx.description}</p>
                        <p className="text-gray-500 text-sm">{new Date(tx.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`font-bold text-lg ${tx.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.type === 'income' ? '+' : '-'}₹{Math.abs(tx.amount).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* More Features Grid */}
          <div className="animate-slideIn">
            <h2 className="text-2xl font-bold text-white mb-6">Premium Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {moreFeatures.map((feature, idx) => (
                <button
                  key={idx}
                  onClick={() => navigate(feature.path)}
                  className="group bg-gradient-to-br from-white/10 to-white/5 hover:from-white/15 hover:to-white/10 border border-white/10 hover:border-white/30 rounded-2xl p-8 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">{feature.icon}</div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-purple-300 transition-colors">{feature.title}</h3>
                  <p className="text-gray-400 text-sm mb-4">{feature.desc}</p>
                  <span className="inline-block px-3 py-1 bg-purple-500/20 text-purple-300 text-xs font-semibold rounded-lg group-hover:bg-purple-500/30 transition-colors">Explore →</span>
                </button>
              ))}
            </div>
          </div>

          {/* Footer Spacing */}
          <div className="mt-16"></div>

        </div>
      </div>
    </div>
  )
}
