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

// Enhanced Circular Progress Component
const CircularProgress = ({
  value,
  label,
  color,
  size = 'md'
}: {
  value: number
  label: string
  color: string
  size?: 'sm' | 'md' | 'lg'
}) => {
  const sizeConfig = {
    sm: { radius: 35, width: 120, height: 120, strokeWidth: 3, fontSize: 'text-lg' },
    md: { radius: 45, width: 160, height: 160, strokeWidth: 3, fontSize: 'text-2xl' },
    lg: { radius: 60, width: 220, height: 220, strokeWidth: 4, fontSize: 'text-4xl' }
  }

  const config = sizeConfig[size]
  const circumference = 2 * Math.PI * config.radius
  const strokeDashoffset = circumference - (value / 100) * circumference

  const getStatusColor = (val: number) => {
    if (val >= 70) return '#10b981'
    if (val >= 50) return '#f59e0b'
    return '#ef4444'
  }

  const getStatusText = (val: number) => {
    if (val >= 70) return 'Excellent'
    if (val >= 50) return 'Good'
    return 'Needs Work'
  }

  const statusColor = getStatusColor(value)
  const statusText = getStatusText(value)

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: config.width, height: config.height }}>
        <svg
          className="w-full h-full transform -rotate-90"
          viewBox={`0 0 ${config.width} ${config.height}`}
        >
          <defs>
            <filter id={`glow-${label}`}>
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Background circle */}
          <circle
            cx={config.width / 2}
            cy={config.height / 2}
            r={config.radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={config.strokeWidth}
          />

          {/* Progress circle with glow */}
          <circle
            cx={config.width / 2}
            cy={config.height / 2}
            r={config.radius}
            fill="none"
            stroke={color}
            strokeWidth={config.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
              filter: `drop-shadow(0 0 8px ${color}40)`
            }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span style={{ color: statusColor }} className={`font-bold ${config.fontSize}`}>
            {value}
          </span>
          <span className="text-xs text-gray-400 mt-1">/100</span>
          <span className="text-xs font-medium text-gray-500 mt-2">{statusText}</span>
        </div>
      </div>

      <div className="mt-4 text-center">
        <p className="text-sm font-semibold text-gray-300">{label}</p>
      </div>
    </div>
  )
}

// Main Score Circle
const MainScoreCircle = ({ score }: { score: number }) => {
  const circumference = 2 * Math.PI * 65
  const strokeDashoffset = circumference - (score / 100) * circumference

  const getGradientColor = (val: number) => {
    if (val >= 70) return 'url(#mainGradientGreen)'
    if (val >= 50) return 'url(#mainGradientYellow)'
    return 'url(#mainGradientRed)'
  }

  const getStatus = (val: number) => {
    if (val >= 70) return { text: 'Excellent Health', emoji: '✨', color: 'text-green-400' }
    if (val >= 50) return { text: 'Good Health', emoji: '👍', color: 'text-yellow-400' }
    return { text: 'Needs Improvement', emoji: '💪', color: 'text-red-400' }
  }

  const status = getStatus(score)

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-56 h-56 mb-8">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
          <defs>
            <linearGradient id="mainGradientGreen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="mainGradientYellow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="mainGradientRed" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
            <filter id="glow-main">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r="65"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="5"
          />

          {/* Progress circle */}
          <circle
            cx="80"
            cy="80"
            r="65"
            fill="none"
            stroke={getGradientColor(score)}
            strokeWidth="5"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)',
              filter: 'drop-shadow(0 0 12px rgba(124,58,237,0.4))'
            }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-6xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            {score}
          </span>
          <span className="text-sm text-gray-400 mt-1">/100</span>
        </div>
      </div>

      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <span className="text-4xl">{status.emoji}</span>
          <h3 className={`text-2xl font-bold ${status.color}`}>{status.text}</h3>
        </div>
        <p className="text-sm text-gray-400">Your financial wellness is on track</p>
      </div>
    </div>
  )
}

// Health Trend Chart
const HealthTrendChart = ({ history }: { history: HealthHistory[] }) => {
  if (history.length === 0) {
    return (
      <div className="bg-gradient-to-br from-slate-800/50 to-slate-700/30 border border-white/10 rounded-2xl p-8 text-center">
        <p className="text-gray-400">No historical data available yet</p>
      </div>
    )
  }

  const maxScore = Math.max(...history.map(h => h.score), 100)
  const minScore = Math.min(...history.map(h => h.score), 0)
  const range = maxScore - minScore || 1

  return (
    <div className="bg-gradient-to-br from-slate-800/40 to-slate-700/20 border border-white/10 rounded-2xl p-6">
      {/* Chart bars */}
      <div className="flex items-flex-end gap-2 h-48 mb-6">
        {history.map((item, idx) => {
          const percentage = ((item.score - minScore) / range) * 100
          const isPositive = idx === 0 || item.score >= (history[idx - 1]?.score || item.score)

          return (
            <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
              <div
                className="w-full rounded-t-lg transition-all duration-300 hover:opacity-90 cursor-pointer relative"
                style={{
                  height: `${Math.max(percentage, 15)}%`,
                  background: isPositive
                    ? 'linear-gradient(to top, #10b981, rgba(16,185,129,0.5))'
                    : 'linear-gradient(to top, #ef4444, rgba(239,68,68,0.5))',
                  boxShadow: isPositive ? '0 0 10px rgba(16,185,129,0.3)' : '0 0 10px rgba(239,68,68,0.3)'
                }}
              >
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900/90 text-white px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  {item.score}
                </div>
              </div>
              <span className="text-xs text-gray-500">
                {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          )
        })}
      </div>

      {/* Stats footer */}
      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
        <div>
          <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Average</p>
          <p className="text-xl font-bold text-gray-200">
            {Math.round(history.reduce((sum, h) => sum + h.score, 0) / history.length)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Highest</p>
          <p className="text-xl font-bold text-green-400">{maxScore}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Trend</p>
          <div className="flex items-center gap-1">
            {history[history.length - 1].score >= history[0].score ? (
              <span className="text-2xl text-green-400">↑</span>
            ) : (
              <span className="text-2xl text-red-400">↓</span>
            )}
            <span className="text-sm font-semibold text-gray-300">
              {Math.abs(history[history.length - 1].score - history[0].score)} pts
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

// Detailed Analysis Card
const DetailedAnalysis = ({ score }: { score: HealthScore }) => {
  const metrics = [
    {
      icon: '💰',
      label: 'Saving Rate',
      value: Math.round(score.savingRate),
      color: '#10b981',
      target: '20%+',
      description: 'Percentage of income saved monthly'
    },
    {
      icon: '📊',
      label: 'Budget Discipline',
      value: Math.round(score.budgetDiscipline),
      color: '#06b6d4',
      target: 'High',
      description: 'Adherence to budget targets'
    },
    {
      icon: '💳',
      label: 'Spending Behavior',
      value: Math.round(score.spendingBehaviour),
      color: '#f59e0b',
      target: 'Optimal',
      description: 'Spending pattern health'
    },
    {
      icon: '💸',
      label: 'Debt Status',
      value: Math.round(score.debtStatus),
      color: '#8b5cf6',
      target: 'Lower is Better',
      description: 'Debt management score'
    }
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {metrics.map((metric, idx) => (
        <div
          key={idx}
          className="bg-gradient-to-br from-slate-800/50 to-slate-700/20 border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all duration-300 hover:translate-y-[-2px] animate-slideIn"
          style={{ animationDelay: `${idx * 0.1}s` }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl">{metric.icon}</span>
            <span className="text-xs font-semibold px-2 py-1 rounded bg-white/5 text-gray-400">
              {metric.target}
            </span>
          </div>

          <p className="text-xs text-gray-500 uppercase font-semibold mb-1">{metric.label}</p>
          <div className="flex items-baseline gap-2 mb-3">
            <p className="text-3xl font-bold" style={{ color: metric.color }}>
              {metric.value}
            </p>
            <span className="text-gray-400 text-sm">%</span>
          </div>

          <p className="text-xs text-gray-500">{metric.description}</p>

          {/* Mini progress bar */}
          <div className="mt-3 w-full bg-white/5 rounded-full h-1 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${metric.value}%`,
                backgroundColor: metric.color,
                boxShadow: `0 0 8px ${metric.color}40`
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

// Improvement Tips
const ImprovementTips = () => {
  const tips = [
    {
      icon: '📈',
      title: 'Boost Your Savings',
      description: 'Increase automatic transfers to savings. Aim for at least 20% of monthly income.',
      action: 'Set Up Auto-Save'
    },
    {
      icon: '📊',
      title: 'Master Your Budget',
      description: 'Review spending patterns and adjust categories. Stick to monthly allocations.',
      action: 'Review Budget'
    },
    {
      icon: '💳',
      title: 'Reduce Debt',
      description: 'Prioritize high-interest debt repayment. Consider debt consolidation strategies.',
      action: 'View Debt Plan'
    },
    {
      icon: '🎯',
      title: 'Set Financial Goals',
      description: 'Create measurable targets for savings, investments, and wealth building.',
      action: 'Create Goals'
    },
    {
      icon: '💡',
      title: 'Smart Spending Habits',
      description: 'Track impulse purchases. Use the 24-hour rule before major spending.',
      action: 'View Tips'
    },
    {
      icon: '🛡️',
      title: 'Emergency Fund First',
      description: 'Build 3-6 months of expenses saved. This provides financial security.',
      action: 'Build Fund'
    }
  ]

  return (
    <div>
      <h3 className="text-2xl font-bold text-gray-100 mb-6 flex items-center gap-2">
        <span className="text-3xl">💡</span>
        Improvement Recommendations
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tips.map((tip, idx) => (
          <div
            key={idx}
            className="bg-gradient-to-br from-slate-800/60 to-slate-700/30 border border-white/10 rounded-2xl p-5 hover:border-purple-500/30 transition-all duration-300 hover:translate-y-[-4px] group animate-slideIn"
            style={{ animationDelay: `${idx * 0.05}s` }}
          >
            <div className="flex items-start gap-3 mb-3">
              <span className="text-3xl">{tip.icon}</span>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-100 text-sm">{tip.title}</h4>
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed mb-4">{tip.description}</p>

            <button className="w-full px-3 py-2 bg-purple-600/20 border border-purple-500/30 text-purple-300 text-xs font-semibold rounded-lg hover:bg-purple-600/40 hover:border-purple-500/60 transition-all duration-300">
              {tip.action}
            </button>
          </div>
        ))}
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
        // Create 7-day history
        const mockHistory: HealthHistory[] = []
        for (let i = 6; i >= 0; i--) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          const variation = Math.floor(Math.random() * 15) - 7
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
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />

      <main style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>💚 Financial Health</h1>
            <p style={{ color: '#9ca3af' }}>Monitor your financial wellness and get personalized recommendations</p>
          </div>

          {score && (
            <>
              {/* Main Score Section */}
              <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 border border-purple-500/20 rounded-3xl p-10 mb-10 animate-slideIn">
                <div className="flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-12">
                  <div className="flex-1 flex justify-center">
                    <MainScoreCircle score={score.score} />
                  </div>

                  <div className="flex-1 space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-gray-100 mb-3">What This Means</h3>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        Your financial health score is calculated from four key metrics: how much you save, your budget discipline,
                        spending patterns, and debt management. A higher score indicates better financial wellness.
                      </p>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-400">Last Calculated</span>
                        <span className="text-sm font-semibold text-gray-200">
                          {new Date(score.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-white/5">
                        <span className="text-sm text-gray-400">Calculation Frequency</span>
                        <span className="text-sm font-semibold text-gray-200">Monthly</span>
                      </div>
                    </div>

                    <button
                      onClick={handleRecalculate}
                      disabled={recalculating}
                      className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl transition-all transform hover:scale-105 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                    >
                      {recalculating ? (
                        <span className="flex items-center justify-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Recalculating...
                        </span>
                      ) : (
                        '♻️ Recalculate Score'
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Component Scores */}
              <div className="mb-10 animate-slideIn" style={{ animationDelay: '0.1s' }}>
                <h2 className="text-2xl font-bold text-gray-100 mb-6 flex items-center gap-2">
                  <span className="text-3xl">📊</span>
                  Score Components
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="animate-scaleIn">
                    <CircularProgress
                      value={Math.round(score.savingRate)}
                      label="Saving Rate"
                      color="#10b981"
                      size="md"
                    />
                  </div>
                  <div className="animate-scaleIn" style={{ animationDelay: '0.1s' }}>
                    <CircularProgress
                      value={Math.round(score.budgetDiscipline)}
                      label="Budget Discipline"
                      color="#06b6d4"
                      size="md"
                    />
                  </div>
                  <div className="animate-scaleIn" style={{ animationDelay: '0.2s' }}>
                    <CircularProgress
                      value={Math.round(score.spendingBehaviour)}
                      label="Spending Behavior"
                      color="#f59e0b"
                      size="md"
                    />
                  </div>
                  <div className="animate-scaleIn" style={{ animationDelay: '0.3s' }}>
                    <CircularProgress
                      value={Math.round(score.debtStatus)}
                      label="Debt Status"
                      color="#8b5cf6"
                      size="md"
                    />
                  </div>
                </div>
              </div>

              {/* Health Trend Chart */}
              <div className="mb-10 animate-slideIn" style={{ animationDelay: '0.2s' }}>
                <h2 className="text-2xl font-bold text-gray-100 mb-6 flex items-center gap-2">
                  <span className="text-3xl">📈</span>
                  7-Day Health Trend
                </h2>
                <HealthTrendChart history={history} />
              </div>

              {/* Detailed Analysis */}
              <div className="mb-10 animate-slideIn" style={{ animationDelay: '0.3s' }}>
                <h2 className="text-2xl font-bold text-gray-100 mb-6 flex items-center gap-2">
                  <span className="text-3xl">🔍</span>
                  Detailed Analysis
                </h2>
                <DetailedAnalysis score={score} />
              </div>

              {/* Improvement Tips */}
              <div className="mb-10 animate-slideIn" style={{ animationDelay: '0.4s' }}>
                <ImprovementTips />
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10 animate-slideIn" style={{ animationDelay: '0.5s' }}>
                <button
                  onClick={() => navigate('/budgets')}
                  className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-500/20 hover:border-blue-500/50 rounded-2xl p-6 transition-all hover:translate-y-[-4px] text-left group"
                >
                  <span className="text-3xl mb-3 block group-hover:scale-110 transition-transform">📊</span>
                  <h4 className="font-bold text-gray-200 mb-1 group-hover:text-blue-400 transition">View Budgets</h4>
                  <p className="text-xs text-gray-500">Create and manage budgets</p>
                </button>

                <button
                  onClick={() => navigate('/analytics')}
                  className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border border-purple-500/20 hover:border-purple-500/50 rounded-2xl p-6 transition-all hover:translate-y-[-4px] text-left group"
                >
                  <span className="text-3xl mb-3 block group-hover:scale-110 transition-transform">📈</span>
                  <h4 className="font-bold text-gray-200 mb-1 group-hover:text-purple-400 transition">Analytics</h4>
                  <p className="text-xs text-gray-500">Analyze spending patterns</p>
                </button>

                <button
                  onClick={() => navigate('/goals')}
                  className="bg-gradient-to-br from-green-900/40 to-green-800/20 border border-green-500/20 hover:border-green-500/50 rounded-2xl p-6 transition-all hover:translate-y-[-4px] text-left group"
                >
                  <span className="text-3xl mb-3 block group-hover:scale-110 transition-transform">🎯</span>
                  <h4 className="font-bold text-gray-200 mb-1 group-hover:text-green-400 transition">Financial Goals</h4>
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
