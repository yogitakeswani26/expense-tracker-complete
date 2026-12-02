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
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else load()
  }, [isAuthenticated, navigate])

  const load = async () => {
    try {
      const res = await analyticsAPI.getOverview().catch(() => ({ overview: { totalIncome: 0, totalExpense: 0 } }))
      setData(res.overview || { totalIncome: 0, totalExpense: 0 })
    } catch (e) {
      setData({ totalIncome: 0, totalExpense: 0 })
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f0f1e' }}><Sidebar /><div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div></div></div>

  const fname = user?.name?.split(' ')[0] || 'User'
  const income = data?.totalIncome || 0
  const expense = data?.totalExpense || 0
  const balance = income - expense
  const saveRate = income > 0 ? Math.round((balance / income) * 100) : 0
  const availSave = income - expense

  const categories = [
    { name: 'Food', percent: 32, value: expense * 0.32, color: '#ff6b6b' },
    { name: 'Travel', percent: 24, value: expense * 0.24, color: '#ffa500' },
    { name: 'Shopping', percent: 18, value: expense * 0.18, color: '#ff69b4' },
    { name: 'Bills', percent: 14, value: expense * 0.14, color: '#4169e1' },
    { name: 'Others', percent: 12, value: expense * 0.12, color: '#9370db' },
  ]

  const moods = [
    { emoji: '😊', label: 'Happy', pct: 35 },
    { emoji: '😐', label: 'Calm', pct: 35 },
    { emoji: '😤', label: 'Stressed', pct: 15 },
    { emoji: '😢', label: 'Bored', pct: 15 },
  ]

  const transactions = [
    { name: 'Domino\'s Pizza', category: 'Food', amount: -450, type: 'expense' },
    { name: 'Salary Credit', category: 'Income', amount: 50000, type: 'income' },
    { name: 'Amazon Shopping', category: 'Shopping', amount: -1299, type: 'expense' },
  ]

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1400px' }}>

          {/* Header with Search */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-black text-white">Good Morning, {fname}! 👋</h1>
              <p className="text-gray-400 mt-1">Here's your financial snapshot for this month</p>
            </div>
            <input
              type="text"
              placeholder="Search transactions... (e.g. 'pizza', '500')"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 w-80"
            />
          </div>

          {/* Overview Cards - 5 metrics with professional styling */}
          <div className="grid grid-cols-5 gap-4 mb-8">
            {[
              { icon: '💰', label: 'Total Balance', value: balance, trend: '+12%', color: 'from-blue-900/50' },
              { icon: '📈', label: 'Total Income', value: income, trend: '+6%', color: 'from-green-900/50' },
              { icon: '📉', label: 'Total Expenses', value: expense, trend: '+5%', color: 'from-red-900/50' },
              { icon: '💎', label: 'Available to Save', value: availSave, trend: '60%', color: 'from-cyan-900/50' },
              { icon: '🎯', label: 'Savings Rate', value: saveRate, trend: `${saveRate}%`, color: 'from-purple-900/50', isPercent: true },
            ].map((card, i) => (
              <div key={i} className={`bg-gradient-to-br ${card.color} to-transparent border border-white/10 rounded-2xl p-5 backdrop-blur-sm hover:border-white/20 transition-all`}>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-3xl">{card.icon}</span>
                  <span className="text-xs font-bold text-green-300 bg-green-900/30 px-2 py-1 rounded">{card.trend}</span>
                </div>
                <p className="text-gray-400 text-xs font-semibold mb-1">{card.label}</p>
                <h3 className="text-2xl font-black text-white">
                  {card.isPercent ? `${card.value}%` : `₹${card.value.toLocaleString('en-IN')}`}
                </h3>
              </div>
            ))}
          </div>

          {/* Middle Section - Widgets */}
          <div className="grid grid-cols-4 gap-5 mb-8">
            {/* Savings Goal */}
            <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/10 border border-indigo-500/30 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-3 flex items-center gap-2">📌 Your Savings Goal</h3>
              <p className="text-white font-black text-2xl mb-2">Save for Macbook Air</p>
              <p className="text-gray-300 text-sm mb-3">₹80,000</p>
              <div className="bg-white/10 rounded-full h-2 mb-2 overflow-hidden">
                <div style={{ width: '62%', height: '100%', backgroundColor: '#06b6d4' }}></div>
              </div>
              <p className="text-xs text-gray-400">₹49,500 saved • ₹30,500 remaining</p>
            </div>

            {/* Financial Health Score */}
            <div className="bg-gradient-to-br from-green-900/40 to-green-800/10 border border-green-500/30 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">💚 Financial Health Score</h3>
              <div className="flex flex-col items-center">
                <div className="relative w-24 h-24 mb-3">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6"/>
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#10b981" strokeWidth="6" strokeDasharray="195 282" strokeLinecap="round"/>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <p className="text-2xl font-black text-white">82</p>
                  </div>
                </div>
                <p className="text-white font-bold text-sm">Great! 🎉</p>
                <p className="text-xs text-gray-400 mt-1">You're doing well with your finances</p>
              </div>
            </div>

            {/* Money Mood Tracker */}
            <div className="bg-gradient-to-br from-yellow-900/40 to-yellow-800/10 border border-yellow-500/30 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">😊 Money Mood Tracker</h3>
              <div className="grid grid-cols-2 gap-3">
                {moods.map((m, i) => (
                  <button key={i} className="text-center p-3 bg-white/5 hover:bg-white/10 rounded-lg transition-all">
                    <p className="text-2xl mb-1">{m.emoji}</p>
                    <p className="text-xs text-white font-semibold">{m.label}</p>
                    <p className="text-xs text-gray-400">{m.pct}%</p>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-3">You're mostly happy while spending 😊</p>
            </div>

            {/* Recent Transactions */}
            <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/10 border border-purple-500/30 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-3 flex justify-between">💜 Recent Transactions <span className="text-xs text-purple-300">View All →</span></h3>
              <div className="space-y-2">
                {transactions.map((tx, i) => (
                  <div key={i} className="flex justify-between items-center p-2 bg-white/5 rounded">
                    <span className="text-sm text-white">{tx.name}</span>
                    <span className={`font-bold text-sm ${tx.type === 'income' ? 'text-green-300' : 'text-red-300'}`}>
                      {tx.type === 'income' ? '+' : '−'}₹{Math.abs(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="grid grid-cols-6 gap-3 mb-8">
            {[
              { icon: '📔', label: 'Daily Money Diary', path: '/diary' },
              { icon: '📊', label: 'Expense Simulator', path: '/analytics' },
              { icon: '🛍️', label: 'No-Buy List', path: '/nobuy' },
              { icon: '😔', label: 'Regret Spending Tracker', path: '/regret' },
              { icon: '📅', label: 'Financial Calendar', path: '/budgets' },
              { icon: '🛒', label: 'Purchase Helper', path: '/budgets' },
            ].map((btn, i) => (
              <button key={i} onClick={() => navigate(btn.path)} className="p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-center transition-all hover:shadow-lg">
                <p className="text-3xl mb-2">{btn.icon}</p>
                <p className="text-xs text-white font-semibold">{btn.label}</p>
              </button>
            ))}
          </div>

          {/* Smart Alerts & Year's Recap */}
          <div className="grid grid-cols-2 gap-5 mb-10">
            <div className="bg-gradient-to-br from-orange-900/40 to-orange-800/10 border border-orange-500/30 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-4 flex justify-between">🔔 Smart Alerts <span className="text-xs text-orange-300">View All →</span></h3>
              <div className="space-y-3">
                <div className="p-3 bg-orange-900/30 rounded border border-orange-500/20">
                  <p className="text-xs text-orange-200 font-bold">⚠️ You've used 90% of your Food budget this month!</p>
                </div>
                <div className="p-3 bg-green-900/30 rounded border border-green-500/20">
                  <p className="text-xs text-green-200 font-bold">✅ Monthly savings goal is on track 📈</p>
                </div>
                <div className="p-3 bg-blue-900/30 rounded border border-blue-500/20">
                  <p className="text-xs text-blue-200 font-bold">💡 Great! You spent 20% less than last month</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/10 border border-purple-500/30 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">🎁 This Year's Recap</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <p className="text-gray-300 text-sm">Total Spend</p>
                  <p className="text-white font-bold">₹1,62,000</p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-gray-300 text-sm">Total Saved</p>
                  <p className="text-green-300 font-bold">₹2,18,000</p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-gray-300 text-sm">Best Month</p>
                  <p className="text-cyan-300 font-bold">December</p>
                </div>
                <button className="w-full mt-3 p-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded transition-all">
                  View Money Wrapped → 🎉
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
