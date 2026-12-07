import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { healthAPI } from '../api/health'
import { useAuthStore } from '../store/authStore'
import {
  getHealthRecommendations,
  getHealthScoreStatus,
  getWeakestHealthMetric,
  type HealthScoreHistoryPoint,
} from '../utils/healthScoreInsights'

interface HealthScore {
  score: number
  savingRate: number
  budgetDiscipline: number
  spendingBehaviour: number
  debtStatus: number
  createdAt?: string
  updatedAt?: string
  date?: string
  month?: string
}

function formatCalculationDate(value?: string) {
  if (!value) return 'Not available'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Not available'
    : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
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
    if (val >= 85) return 'Excellent'
    if (val >= 70) return 'Good'
    if (val >= 50) return 'Fair'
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
const MainScoreCircle = ({ score, focusLabel }: { score: number; focusLabel: string }) => {
  const circumference = 2 * Math.PI * 65
  const strokeDashoffset = circumference - (score / 100) * circumference

  const getStrokeColor = (val: number) => {
    if (val >= 85) return '#10b981'
    if (val >= 70) return '#22c55e'
    if (val >= 50) return '#f59e0b'
    return '#ef4444'
  }

  const status = getHealthScoreStatus(score)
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
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: status.color, margin: 0 }}>{status.label} financial health</h3>
        </div>
        <p style={{ fontSize: '14px', color: '#9ca3af', margin: 0 }}>
          {score >= 70 ? 'Keep building on your stronger areas.' : `Focus first on ${focusLabel.toLowerCase()}.`}
        </p>
      </div>
    </div>
  )
}

// Health Trend Chart with inline styles
const HealthTrendChart = ({ history }: { history: HealthScoreHistoryPoint[] }) => {
  if (history.length < 2) {
    return (
      <div style={{
        background: 'linear-gradient(to bottom right, rgba(30,41,59,0.5), rgba(51,65,85,0.3))',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '16px',
        padding: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '20px',
        flexWrap: 'wrap',
      }}>
        <div>
          <p style={{ color: '#e5e7eb', fontWeight: '700', margin: '0 0 6px' }}>
            {history.length === 0 ? 'Monthly trend not available yet' : 'Your first monthly score is recorded'}
          </p>
          <p style={{ color: '#9ca3af', margin: 0, fontSize: '13px' }}>
            {history.length === 0
              ? 'A trend will appear after a monthly score has been saved.'
              : 'Your trend will appear after another month is recorded. Recalculating updates this month instead of adding duplicate points.'}
          </p>
        </div>
        {history[0] && (
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#9ca3af', fontSize: '12px', margin: '0 0 4px' }}>Current month</p>
            <strong style={{ color: '#c084fc', fontSize: '24px' }}>{history[0].score}/100</strong>
          </div>
        )}
      </div>
    )
  }

  const maxScore = Math.max(...history.map(h => h.score))
  const range = 100

  return (
    <div style={{
      background: 'linear-gradient(to bottom right, rgba(30,41,59,0.4), rgba(51,65,85,0.2))',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '16px',
      padding: '24px'
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '192px', marginBottom: '24px' }}>
        {history.map((item, idx) => {
          const percentage = (item.score / range) * 100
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
                {new Date(item.month ? `${item.month}-01T00:00:00` : item.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}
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
      description: 'Savings from recorded month-to-date income and expenses'
    },
    {
      icon: '📊',
      label: 'Budget Discipline',
      value: Math.round(score.budgetDiscipline),
      color: '#06b6d4',
      description: 'Score based on recorded spending against budget limits'
    },
    {
      icon: '💳',
      label: 'Category Variety',
      value: Math.round(score.spendingBehaviour),
      color: '#f59e0b',
      description: 'Category variety only; not a judgment of spending quality'
    },
    {
      icon: '💸',
      label: 'Debt Status',
      value: Math.round(score.debtStatus),
      color: '#8b5cf6',
      description: 'Tracked outstanding debt relative to recorded monthly income'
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
  const navigate = useNavigate()
  const { token } = useAuthStore()
  const [score, setScore] = useState<HealthScore | null>(null)
  const [history, setHistory] = useState<HealthScoreHistoryPoint[]>([])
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
      const latest = await healthAPI.getLatest()
      const currentScore = latest?.score ?? (await healthAPI.calculate())?.score
      setScore(currentScore || null)
      const historyResponse = await healthAPI.getHistory()
      setHistory((historyResponse?.scores || []).map((item: HealthScore) => ({
        date: item.updatedAt || item.createdAt || item.date || item.month || '',
        month: item.month,
        score: Number(item.score),
      })))
    } catch (err: any) {
      console.error('Error loading health score:', err)
      setScore(null)
      setHistory([])
      setError('Could not load your financial health score. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleRecalculate = async () => {
    setRecalculating(true)
    try {
      await healthAPI.calculate()
      await loadData()
    } catch (err: any) {
      console.error('Error recalculating score:', err)
      setError('Failed to recalculate score')
    } finally {
      setRecalculating(false)
    }
  }

  if (loading) {
    return (
      <div className="app-sidebar-layout" style={{ backgroundColor: '#0a0e27' }}>
        <Sidebar />
        <div className="app-sidebar-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
            <p style={{ color: '#9ca3af' }}>Loading your health score...</p>
          </div>
        </div>
      </div>
    )
  }

  const healthRecommendations = score ? getHealthRecommendations(score) : []
  const weakestMetric = score ? getWeakestHealthMetric(score) : null

  return (
    <div className="app-sidebar-layout" style={{ backgroundColor: '#0a0e27' }}>
      <Sidebar />

      <main className="app-sidebar-content">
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
                  <MainScoreCircle score={score.score} focusLabel={weakestMetric?.label || 'your lowest score component'} />
                </div>

                <div style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#f3f4f6', marginBottom: '12px' }}>What This Means</h3>
                    <p style={{ color: '#9ca3af', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
                      The score is an estimate from four equally weighted measures: saving rate, budget discipline, category variety,
                      and tracked debt. It only reflects data recorded in this app; category variety is not a judgment of spending quality.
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
                        {formatCalculationDate(score.updatedAt || score.createdAt || score.date)}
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

              <section aria-labelledby="health-next-steps" style={{
                marginBottom: '40px',
                padding: '24px',
                borderRadius: '20px',
                border: '1px solid rgba(168,85,247,0.25)',
                background: 'linear-gradient(135deg, rgba(126,39,237,0.12), rgba(30,41,59,0.45))',
              }}>
                <h2 id="health-next-steps" style={{ fontSize: '22px', fontWeight: '700', color: '#f3f4f6', margin: '0 0 8px' }}>
                  Your next best steps
                </h2>
                <p style={{ color: '#9ca3af', fontSize: '13px', lineHeight: '1.5', margin: '0 0 18px' }}>
                  Prioritized from your lowest score components. The score reflects only income, expenses, budgets, and debts recorded here.
                  {weakestMetric ? ` Current focus: ${weakestMetric.label} (${Math.round(weakestMetric.value)}/100).` : ''}
                </p>
                {healthRecommendations.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '14px' }}>
                    {healthRecommendations.map((recommendation) => (
                      <article key={recommendation.id} style={{ borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(15,23,42,0.55)', padding: '18px' }}>
                        <p style={{ color: '#c4b5fd', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 8px' }}>
                          Focus area · {Math.round(recommendation.score)}/100
                        </p>
                        <h3 style={{ color: '#f1f5f9', fontSize: '16px', margin: '0 0 8px' }}>{recommendation.title}</h3>
                        <p style={{ color: '#9ca3af', fontSize: '13px', lineHeight: '1.5', minHeight: '58px', margin: '0 0 14px' }}>{recommendation.detail}</p>
                        <button type="button" onClick={() => navigate(recommendation.path)} style={{ border: 0, background: 'transparent', color: '#c4b5fd', padding: 0, fontWeight: '700', cursor: 'pointer' }}>
                          {recommendation.action} →
                        </button>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: '#a7f3d0', fontSize: '14px', margin: 0 }}>No low-scoring areas need attention right now. Keep your records up to date.</p>
                )}
              </section>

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
                    label="Category Variety"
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
                  Recent Score History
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
