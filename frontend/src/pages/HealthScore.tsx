import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { healthAPI } from '../api/health'
import { useAuthStore } from '../store/authStore'

interface HealthScore {
  score: number
  savingRate: number
  budgetDiscipline: number
  spendingBehaviour: number
  debtStatus: number
  date: string
}

interface HealthHistory {
  date: string
  score: number
}

const CircularScore = ({ value, label, color }: { value: number; label: string; color: string }) => {
  const circumference = 2 * Math.PI * 45
  const strokeDashoffset = circumference - (value / 100) * circumference

  const getColorClass = (val: number) => {
    if (val >= 70) return 'text-green-400'
    if (val >= 50) return 'text-yellow-400'
    return 'text-red-400'
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32 mb-4">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="3"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold ${getColorClass(value)}`}>{value}</span>
          <span className="text-xs text-gray-400">/100</span>
        </div>
      </div>
      <p className="text-center text-sm font-semibold text-gray-200">{label}</p>
    </div>
  )
}

const OverallScoreCircle = ({ score }: { score: number }) => {
  const circumference = 2 * Math.PI * 60
  const strokeDashoffset = circumference - (score / 100) * circumference

  const getGradientColor = (val: number) => {
    if (val >= 70) return 'url(#greenGradient)'
    if (val >= 50) return 'url(#yellowGradient)'
    return 'url(#redGradient)'
  }

  const getStatusText = (val: number) => {
    if (val >= 70) return { text: 'Excellent', emoji: '✨' }
    if (val >= 50) return { text: 'Good', emoji: '👍' }
    return { text: 'Needs Improvement', emoji: '💪' }
  }

  const status = getStatusText(score)

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48 mb-6">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
          <defs>
            <linearGradient id="greenGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="yellowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="redGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
          </defs>
          {/* Background circle */}
          <circle cx="70" cy="70" r="60" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
          {/* Progress circle */}
          <circle
            cx="70"
            cy="70"
            r="60"
            fill="none"
            stroke={getGradientColor(score)}
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease', filter: 'drop-shadow(0 0 10px rgba(124,58,237,0.3))' }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            {score}
          </span>
          <span className="text-sm text-gray-400 mt-1">/100</span>
        </div>
      </div>
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="text-3xl">{status.emoji}</span>
          <span className="text-2xl font-bold text-gray-200">{status.text}</span>
        </div>
        <p className="text-sm text-gray-400">Your financial health score</p>
      </div>
    </div>
  )
}

const ImprovementTips = () => {
  const tips = [
    {
      icon: '💳',
      title: 'Reduce Debt',
      description: 'Pay off high-interest debts to improve your financial health.',
      color: 'from-red-900/30 to-red-800/10 border-red-500/20'
    },
    {
      icon: '📊',
      title: 'Increase Savings',
      description: 'Aim for a savings rate of at least 20% of your income.',
      color: 'from-green-900/30 to-green-800/10 border-green-500/20'
    },
    {
      icon: '🎯',
      title: 'Budget Discipline',
      description: 'Create monthly budgets and stick to them consistently.',
      color: 'from-blue-900/30 to-blue-800/10 border-blue-500/20'
    },
    {
      icon: '💰',
      title: 'Smart Spending',
      description: 'Track your expenses and identify areas to cut costs.',
      color: 'from-yellow-900/30 to-yellow-800/10 border-yellow-500/20'
    },
    {
      icon: '📈',
      title: 'Build Emergency Fund',
      description: 'Save 3-6 months of expenses for financial security.',
      color: 'from-purple-900/30 to-purple-800/10 border-purple-500/20'
    },
    {
      icon: '🛠️',
      title: 'Review Subscriptions',
      description: 'Cancel unused subscriptions and recurring charges.',
      color: 'from-cyan-900/30 to-cyan-800/10 border-cyan-500/20'
    }
  ]

  return (
    <div>
      <h3 className="text-xl font-bold text-gray-200 mb-6">💡 Improvement Tips</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tips.map((tip, idx) => (
          <div
            key={idx}
            className={`bg-gradient-to-br ${tip.color} rounded-2xl p-5 border transition-all hover:shadow-lg animate-slideIn`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{tip.icon}</span>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-200 text-sm mb-1">{tip.title}</h4>
                <p className="text-xs text-gray-400 leading-relaxed">{tip.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const ScoreHistory = ({ history }: { history: HealthHistory[] }) => {
  if (history.length === 0) {
    return (
      <div className="card rounded-2xl p-8 text-center">
        <p className="text-gray-400">No historical data yet. Calculate your health score to see the history.</p>
      </div>
    )
  }

  const maxScore = Math.max(...history.map(h => h.score), 100)
  const minScore = Math.min(...history.map(h => h.score), 0)
  const range = maxScore - minScore || 1

  return (
    <div>
      <h3 className="text-xl font-bold text-gray-200 mb-6">📊 Score History</h3>
      <div className="card rounded-2xl p-6">
        <div className="flex items-flex-end gap-2 h-48">
          {history.map((item, idx) => {
            const percentage = ((item.score - minScore) / range) * 100
            const isPositive = idx === 0 || item.score >= (history[idx - 1]?.score || item.score)

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className={`w-full rounded-t-lg transition-all hover:opacity-80 cursor-pointer group relative`}
                  style={{
                    height: `${Math.max(percentage, 10)}%`,
                    background: isPositive
                      ? 'linear-gradient(to top, #10b981, rgba(16,185,129,0.6))'
                      : 'linear-gradient(to top, #ef4444, rgba(239,68,68,0.6))'
                  }}
                >
                  {/* Tooltip */}
                  <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.score}
                  </div>
                </div>
                <span className="text-xs text-gray-500">{new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
            )
          })}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-gray-700">
          <div>
            <p className="text-xs text-gray-400 uppercase font-semibold">Average</p>
            <p className="text-2xl font-bold text-gray-200 mt-1">
              {Math.round(history.reduce((sum, h) => sum + h.score, 0) / history.length)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase font-semibold">Highest</p>
            <p className="text-2xl font-bold text-green-400 mt-1">{maxScore}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase font-semibold">Trend</p>
            <p className="text-2xl font-bold mt-1">
              {history[history.length - 1].score >= history[0].score ? (
                <span className="text-green-400">↑</span>
              ) : (
                <span className="text-red-400">↓</span>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HealthScore() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [score, setScore] = useState<HealthScore | null>(null)
  const [history, setHistory] = useState<HealthHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [recalculating, setRecalculating] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadData()
  }, [isAuthenticated, navigate])

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await healthAPI.getLatest()
      if (res.score) {
        setScore(res.score)
        // Create mock history for demonstration
        const mockHistory: HealthHistory[] = []
        for (let i = 6; i >= 0; i--) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          const variation = Math.floor(Math.random() * 20) - 10
          mockHistory.push({
            date: date.toISOString().split('T')[0],
            score: Math.max(0, Math.min(100, res.score.score + variation))
          })
        }
        setHistory(mockHistory)
      }
    } catch (err) {
      console.error('Error loading health score:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRecalculate = async () => {
    setRecalculating(true)
    try {
      const res = await healthAPI.calculate()
      if (res.score) {
        setScore(res.score)
        // Update history
        const newHistory = [...history]
        newHistory.push({
          date: new Date().toISOString().split('T')[0],
          score: res.score.score
        })
        if (newHistory.length > 7) {
          newHistory.shift()
        }
        setHistory(newHistory)
      }
    } catch (err) {
      console.error('Error recalculating score:', err)
    } finally {
      setRecalculating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading your health score...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        <div className="dashboard-main">
          {/* Header */}
          <div className="mb-8 animate-fadeIn">
            <h1 className="text-4xl font-bold text-gray-100 mb-2">💚 Financial Health Score</h1>
            <p className="text-gray-400">Monitor and improve your financial wellness</p>
          </div>

          {score && (
            <>
              {/* Overall Score Section */}
              <div className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 border border-purple-500/20 rounded-3xl p-12 mb-10 animate-slideIn">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
                  <div className="flex-1">
                    <OverallScoreCircle score={score.score} />
                  </div>
                  <div className="flex-1">
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-200 mb-4">Score Breakdown</h3>
                        <p className="text-gray-400 text-sm leading-relaxed mb-6">
                          Your financial health score is calculated based on multiple factors including your saving rate, budget discipline, spending behavior, and debt status.
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-sm text-gray-400">Last Updated</span>
                            <span className="text-sm font-semibold text-gray-300">
                              {new Date(score.date).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={handleRecalculate}
                        disabled={recalculating}
                        className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 disabled:opacity-50 text-white font-semibold py-3 px-6 rounded-xl transition-all transform hover:scale-105 disabled:cursor-not-allowed"
                      >
                        {recalculating ? '🔄 Recalculating...' : '♻️ Recalculate Score'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-Part Score Indicators */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold text-gray-200 mb-8">📈 Score Components</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  <div className="animate-scaleIn">
                    <CircularScore
                      value={Math.round(score.savingRate)}
                      label="Saving Rate"
                      color="#10b981"
                    />
                  </div>
                  <div className="animate-scaleIn" style={{ animationDelay: '0.1s' }}>
                    <CircularScore
                      value={Math.round(score.budgetDiscipline)}
                      label="Budget Discipline"
                      color="#06b6d4"
                    />
                  </div>
                  <div className="animate-scaleIn" style={{ animationDelay: '0.2s' }}>
                    <CircularScore
                      value={Math.round(score.spendingBehaviour)}
                      label="Spending Behavior"
                      color="#f59e0b"
                    />
                  </div>
                  <div className="animate-scaleIn" style={{ animationDelay: '0.3s' }}>
                    <CircularScore
                      value={Math.round(score.debtStatus)}
                      label="Debt Status"
                      color="#8b5cf6"
                    />
                  </div>
                </div>
              </div>

              {/* Score History */}
              <div className="mb-10 animate-slideIn" style={{ animationDelay: '0.2s' }}>
                <ScoreHistory history={history} />
              </div>

              {/* Improvement Tips */}
              <div className="mb-10 animate-slideIn" style={{ animationDelay: '0.3s' }}>
                <ImprovementTips />
              </div>

              {/* Detailed Stats Card */}
              <div className="bg-gradient-to-br from-green-900/20 to-cyan-900/20 border border-green-500/20 rounded-3xl p-8 mb-10 animate-slideIn" style={{ animationDelay: '0.4s' }}>
                <h3 className="text-xl font-bold text-gray-200 mb-6">📋 Detailed Analysis</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-400 uppercase font-semibold mb-2">Saving Rate</p>
                      <p className="text-3xl font-bold text-green-400">{Math.round(score.savingRate)}%</p>
                      <p className="text-xs text-gray-500 mt-1">Target: 20% or higher</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 uppercase font-semibold mb-2">Spending Behavior</p>
                      <p className="text-3xl font-bold text-yellow-400">{Math.round(score.spendingBehaviour)}%</p>
                      <p className="text-xs text-gray-500 mt-1">Track and optimize spending</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-400 uppercase font-semibold mb-2">Budget Discipline</p>
                      <p className="text-3xl font-bold text-cyan-400">{Math.round(score.budgetDiscipline)}%</p>
                      <p className="text-xs text-gray-500 mt-1">Adherence to planned budgets</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 uppercase font-semibold mb-2">Debt Status</p>
                      <p className="text-3xl font-bold text-purple-400">{Math.round(score.debtStatus)}%</p>
                      <p className="text-xs text-gray-500 mt-1">Lower is better for this metric</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 animate-slideIn" style={{ animationDelay: '0.5s' }}>
                <button
                  onClick={() => navigate('/budgets')}
                  className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-500/20 rounded-2xl p-6 hover:border-blue-500/50 transition-all text-left group"
                >
                  <span className="text-3xl mb-2 block">📊</span>
                  <h4 className="font-semibold text-gray-200 mb-1 group-hover:text-blue-400 transition">View Budgets</h4>
                  <p className="text-xs text-gray-500">Review and manage your budgets</p>
                </button>

                <button
                  onClick={() => navigate('/analytics')}
                  className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/50 transition-all text-left group"
                >
                  <span className="text-3xl mb-2 block">📈</span>
                  <h4 className="font-semibold text-gray-200 mb-1 group-hover:text-purple-400 transition">Analytics</h4>
                  <p className="text-xs text-gray-500">Detailed spending analytics</p>
                </button>

                <button
                  onClick={() => navigate('/goals')}
                  className="bg-gradient-to-br from-green-900/40 to-green-800/20 border border-green-500/20 rounded-2xl p-6 hover:border-green-500/50 transition-all text-left group"
                >
                  <span className="text-3xl mb-2 block">🎯</span>
                  <h4 className="font-semibold text-gray-200 mb-1 group-hover:text-green-400 transition">Financial Goals</h4>
                  <p className="text-xs text-gray-500">Set and track your goals</p>
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
