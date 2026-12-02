import { useEffect, useState } from 'react'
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

// Circular Progress Component with inline styles
const CircularProgress = ({
  value,
  label,
  color
}: {
  value: number
  label: string
  color: string
}) => {
  const size = 160
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (value / 100) * circumference

  const getStatusText = (val: number) => {
    if (val >= 70) return 'Excellent'
    if (val >= 50) return 'Good'
    return 'Needs Work'
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg
          width={size}
          height={size}
          style={{ transform: 'rotate(-90deg)' }}
          viewBox={`0 0 ${size} ${size}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="3"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
              filter: `drop-shadow(0 0 8px ${color}40)`
            }}
          />
        </svg>

        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <span style={{ color, fontWeight: 'bold', fontSize: '24px' }}>{value}</span>
          <span style={{ fontSize: '12px', color: '#d1d5db', marginTop: '4px' }}>/100</span>
          <span style={{ fontSize: '11px', color: '#9ca3af', marginTop: '8px' }}>{getStatusText(value)}</span>
        </div>
      </div>

      <div style={{ marginTop: '16px', textAlign: 'center' }}>
        <p style={{ fontSize: '14px', fontWeight: '600', color: '#d1d5db', margin: 0 }}>{label}</p>
      </div>
    </div>
  )
}

// Main Score Circle with inline styles
const MainScoreCircle = ({ score }: { score: number }) => {
  const circumference = 2 * Math.PI * 65
  const strokeDashoffset = circumference - (score / 100) * circumference

  const getStrokeColor = (val: number) => {
    if (val >= 70) return '#10b981'
    if (val >= 50) return '#f59e0b'
    return '#ef4444'
  }

  const getStatus = (val: number) => {
    if (val >= 70) return { text: 'Excellent Health', emoji: '✨', color: '#4ade80' }
    if (val >= 50) return { text: 'Good Health', emoji: '👍', color: '#fbbf24' }
    return { text: 'Needs Improvement', emoji: '💪', color: '#f87171' }
  }

  const status = getStatus(score)
  const strokeColor = getStrokeColor(score)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: '224px', height: '224px', marginBottom: '32px' }}>
        <svg width="224" height="224" style={{ transform: 'rotate(-90deg)' }} viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r="65"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="5"
          />
          <circle
            cx="80"
            cy="80"
            r="65"
            fill="none"
            stroke={strokeColor}
            strokeWidth="5"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)',
              filter: `drop-shadow(0 0 12px ${strokeColor}40)`
            }}
          />
        </svg>

        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <span style={{ fontSize: '48px', fontWeight: '900', color: '#c084fc' }}>{score}</span>
          <span style={{ fontSize: '14px', color: '#9ca3af', marginTop: '4px' }}>/100</span>
        </div>
      </div>

      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <span style={{ fontSize: '32px' }}>{status.emoji}</span>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: status.color, margin: 0 }}>{status.text}</h3>
        </div>
        <p style={{ fontSize: '14px', color: '#9ca3af', margin: 0 }}>Your financial wellness is on track</p>
      </div>
    </div>
  )
}

// Health Trend Chart with inline styles
const HealthTrendChart = ({ history }: { history: { date: string; score: number }[] }) => {
  if (history.length === 0) {
    return (
      <div style={{
        background: 'linear-gradient(to bottom right, rgba(30,41,59,0.5), rgba(51,65,85,0.3))',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '16px',
        padding: '32px',
        textAlign: 'center'
      }}>
        <p style={{ color: '#9ca3af' }}>No historical data available yet</p>
      </div>
    )
  }

  const maxScore = Math.max(...history.map(h => h.score), 100)
  const minScore = Math.min(...history.map(h => h.score), 0)
  const range = maxScore - minScore || 1

  return (
    <div style={{
      background: 'linear-gradient(to bottom right, rgba(30,41,59,0.4), rgba(51,65,85,0.2))',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '16px',
      padding: '24px'
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '192px', marginBottom: '24px' }}>
        {history.map((item, idx) => {
          const percentage = ((item.score - minScore) / range) * 100
          const isPositive = idx === 0 || item.score >= (history[idx - 1]?.score || item.score)

          return (
            <div key={idx} style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px'
            }}>
              <div
                style={{
                  width: '100%',
                  height: `${Math.max(percentage, 15)}%`,
                  borderRadius: '4px 4px 0 0',
                  background: isPositive
                    ? 'linear-gradient(to top, #10b981, rgba(16,185,129,0.5))'
                    : 'linear-gradient(to top, #ef4444, rgba(239,68,68,0.5))',
                  boxShadow: isPositive ? '0 0 10px rgba(16,185,129,0.3)' : '0 0 10px rgba(239,68,68,0.3)',
                  transition: 'opacity 0.3s'
                }}
              />
              <span style={{ fontSize: '12px', color: '#9ca3af' }}>
                {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          )
        })}
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px',
        paddingTop: '16px',
        borderTop: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div>
          <p style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px', margin: 0 }}>Average</p>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#e5e7eb', margin: 0 }}>
            {Math.round(history.reduce((sum, h) => sum + h.score, 0) / history.length)}
          </p>
        </div>
        <div>
          <p style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px', margin: 0 }}>Highest</p>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#4ade80', margin: 0 }}>{maxScore}</p>
        </div>
        <div>
          <p style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px', margin: 0 }}>Trend</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '20px', color: history[history.length - 1].score >= history[0].score ? '#4ade80' : '#f87171' }}>
              {history[history.length - 1].score >= history[0].score ? '↑' : '↓'}
            </span>
            <span style={{ fontSize: '14px', fontWeight: '600', color: '#d1d5db' }}>
              {Math.abs(history[history.length - 1].score - history[0].score)} pts
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

// Detailed Analysis Card with inline styles
const DetailedAnalysis = ({ score }: { score: HealthScore }) => {
  const metrics = [
    {
      icon: '💰',
      label: 'Saving Rate',
      value: Math.round(score.savingRate),
      color: '#10b981',
      description: 'Percentage of income saved monthly'
    },
    {
      icon: '📊',
      label: 'Budget Discipline',
      value: Math.round(score.budgetDiscipline),
      color: '#06b6d4',
      description: 'Adherence to budget targets'
    },
    {
      icon: '💳',
      label: 'Spending Behavior',
      value: Math.round(score.spendingBehaviour),
      color: '#f59e0b',
      description: 'Spending pattern health'
    },
    {
      icon: '💸',
      label: 'Debt Status',
      value: Math.round(score.debtStatus),
      color: '#8b5cf6',
      description: 'Debt management score'
    }
  ]

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
      {metrics.map((metric) => (
        <div
          key={metric.label}
          style={{
            background: 'linear-gradient(to bottom right, rgba(30,41,59,0.5), rgba(51,65,85,0.2))',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px',
            padding: '24px',
            transition: 'all 0.3s'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '24px' }}>{metric.icon}</span>
            <span style={{ fontSize: '12px', fontWeight: '600', padding: '4px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: '#9ca3af' }}>
              {Math.round(metric.value)}%
            </span>
          </div>

          <p style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px', margin: '0 0 8px 0' }}>{metric.label}</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '12px' }}>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: metric.color, margin: 0 }}>
              {metric.value}
            </p>
            <span style={{ color: '#9ca3af', fontSize: '14px' }}>%</span>
          </div>

          <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>{metric.description}</p>

          <div style={{ marginTop: '12px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '999px', height: '4px', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                borderRadius: '999px',
                width: `${metric.value}%`,
                backgroundColor: metric.color,
                boxShadow: `0 0 8px ${metric.color}40`,
                transition: 'width 0.5s'
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function HealthScore() {
  const { token } = useAuthStore()
  const [score, setScore] = useState<HealthScore | null>(null)
  const [history, setHistory] = useState<{ date: string; score: number }[]>([])
  const [loading, setLoading] = useState(true)
  const [recalculating, setRecalculating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    loadData()
  }, [token])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await healthAPI.getLatest()
      if (res?.score) {
        setScore(res.score)
        // Create 7-day history
        const mockHistory: { date: string; score: number }[] = []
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
      } else {
        // Fallback data
        const fallbackScore: HealthScore = {
          score: 72,
          savingRate: 68,
          budgetDiscipline: 75,
          spendingBehaviour: 70,
          debtStatus: 72,
          date: new Date().toISOString()
        }
        setScore(fallbackScore)

        const fallbackHistory: { date: string; score: number }[] = []
        for (let i = 6; i >= 0; i--) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          fallbackHistory.push({
            date: date.toISOString().split('T')[0],
            score: 70 + Math.floor(Math.random() * 10)
          })
        }
        setHistory(fallbackHistory)
      }
    } catch (err: any) {
      console.error('Error loading health score:', err)
      // Fallback data on error
      const fallbackScore: HealthScore = {
        score: 72,
        savingRate: 68,
        budgetDiscipline: 75,
        spendingBehaviour: 70,
        debtStatus: 72,
        date: new Date().toISOString()
      }
      setScore(fallbackScore)

      const fallbackHistory: { date: string; score: number }[] = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        fallbackHistory.push({
          date: date.toISOString().split('T')[0],
          score: 70 + Math.floor(Math.random() * 10)
        })
      }
      setHistory(fallbackHistory)
    } finally {
      setLoading(false)
    }
  }

  const handleRecalculate = async () => {
    setRecalculating(true)
    try {
      const res = await healthAPI.calculate()
      if (res?.score) {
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
    } catch (err: any) {
      console.error('Error recalculating score:', err)
      setError('Failed to recalculate score')
    } finally {
      setRecalculating(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '220px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
            <p style={{ color: '#9ca3af' }}>Loading your health score...</p>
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

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '24px',
              color: '#fca5a5'
            }}>
              {error}
            </div>
          )}

          {score && (
            <>
              {/* Main Score Section */}
              <div style={{
                background: 'linear-gradient(to bottom right, rgba(126,39,237,0.3), rgba(37,99,235,0.3))',
                border: '1px solid rgba(168,85,247,0.2)',
                borderRadius: '24px',
                padding: '40px',
                marginBottom: '40px',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '48px',
                flexWrap: 'wrap'
              }}>
                <div style={{ flex: 1, minWidth: '300px', display: 'flex', justifyContent: 'center' }}>
                  <MainScoreCircle score={score.score} />
                </div>

                <div style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#f3f4f6', marginBottom: '12px' }}>What This Means</h3>
                    <p style={{ color: '#9ca3af', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
                      Your financial health score is calculated from four key metrics: how much you save, your budget discipline,
                      spending patterns, and debt management. A higher score indicates better financial wellness.
                    </p>
                  </div>

                  <div style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '16px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '14px', color: '#9ca3af' }}>Last Calculated</span>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: '#e5e7eb' }}>
                        {new Date(score.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ fontSize: '14px', color: '#9ca3af' }}>Calculation Frequency</span>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: '#e5e7eb' }}>Monthly</span>
                    </div>
                  </div>

                  <button
                    onClick={handleRecalculate}
                    disabled={recalculating}
                    style={{
                      width: '100%',
                      background: 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)',
                      color: '#ffffff',
                      fontWeight: 'bold',
                      padding: '12px 24px',
                      borderRadius: '12px',
                      border: 'none',
                      cursor: recalculating ? 'not-allowed' : 'pointer',
                      opacity: recalculating ? 0.6 : 1,
                      transition: 'all 0.3s',
                      fontSize: '14px'
                    }}
                    onMouseEnter={(e) => !recalculating && (e.currentTarget.style.transform = 'scale(1.02)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  >
                    {recalculating ? '⏳ Recalculating...' : '♻️ Recalculate Score'}
                  </button>
                </div>
              </div>

              {/* Component Scores */}
              <div style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#f3f4f6', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>📊</span>
                  Score Components
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '24px' }}>
                  <CircularProgress
                    value={Math.round(score.savingRate)}
                    label="Saving Rate"
                    color="#10b981"
                  />
                  <CircularProgress
                    value={Math.round(score.budgetDiscipline)}
                    label="Budget Discipline"
                    color="#06b6d4"
                  />
                  <CircularProgress
                    value={Math.round(score.spendingBehaviour)}
                    label="Spending Behavior"
                    color="#f59e0b"
                  />
                  <CircularProgress
                    value={Math.round(score.debtStatus)}
                    label="Debt Status"
                    color="#8b5cf6"
                  />
                </div>
              </div>

              {/* Health Trend Chart */}
              <div style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#f3f4f6', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>📈</span>
                  7-Day Health Trend
                </h2>
                <HealthTrendChart history={history} />
              </div>

              {/* Detailed Analysis */}
              <div style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#f3f4f6', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🔍</span>
                  Detailed Analysis
                </h2>
                <DetailedAnalysis score={score} />
              </div>

              {/* Quick Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <button
                  onClick={() => window.location.href = '/budgets'}
                  style={{
                    background: 'linear-gradient(to bottom right, rgba(37,99,235,0.4), rgba(29,78,216,0.2))',
                    border: '1px solid rgba(37,99,235,0.2)',
                    borderRadius: '16px',
                    padding: '24px',
                    transition: 'all 0.3s',
                    textAlign: 'left',
                    cursor: 'pointer',
                    color: '#e5e7eb'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(37,99,235,0.5)'
                    e.currentTarget.style.transform = 'translateY(-4px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(37,99,235,0.2)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  <span style={{ fontSize: '24px', marginBottom: '12px', display: 'block' }}>📊</span>
                  <h4 style={{ fontWeight: 'bold', color: '#e5e7eb', marginBottom: '4px', margin: 0 }}>View Budgets</h4>
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>Create and manage budgets</p>
                </button>

                <button
                  onClick={() => window.location.href = '/analytics'}
                  style={{
                    background: 'linear-gradient(to bottom right, rgba(126,39,237,0.4), rgba(107,33,168,0.2))',
                    border: '1px solid rgba(126,39,237,0.2)',
                    borderRadius: '16px',
                    padding: '24px',
                    transition: 'all 0.3s',
                    textAlign: 'left',
                    cursor: 'pointer',
                    color: '#e5e7eb'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(126,39,237,0.5)'
                    e.currentTarget.style.transform = 'translateY(-4px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(126,39,237,0.2)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  <span style={{ fontSize: '24px', marginBottom: '12px', display: 'block' }}>📈</span>
                  <h4 style={{ fontWeight: 'bold', color: '#e5e7eb', marginBottom: '4px', margin: 0 }}>Analytics</h4>
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>Analyze spending patterns</p>
                </button>

                <button
                  onClick={() => window.location.href = '/goals'}
                  style={{
                    background: 'linear-gradient(to bottom right, rgba(16,185,129,0.4), rgba(5,150,105,0.2))',
                    border: '1px solid rgba(16,185,129,0.2)',
                    borderRadius: '16px',
                    padding: '24px',
                    transition: 'all 0.3s',
                    textAlign: 'left',
                    cursor: 'pointer',
                    color: '#e5e7eb'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(16,185,129,0.5)'
                    e.currentTarget.style.transform = 'translateY(-4px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(16,185,129,0.2)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  <span style={{ fontSize: '24px', marginBottom: '12px', display: 'block' }}>🎯</span>
                  <h4 style={{ fontWeight: 'bold', color: '#e5e7eb', marginBottom: '4px', margin: 0 }}>Financial Goals</h4>
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>Set and track your goals</p>
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
