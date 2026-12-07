import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'
import { insightsAPI } from '../api/insightsAPI'
import Toast from '../components/Toast'

interface Insight {
  id: string
  type: 'warning' | 'tip' | 'alert' | 'success'
  title: string
  description: string
  action?: string
  priority: 'high' | 'medium' | 'low'
  metric: string
  icon: string
}

export default function SmartInsights() {
  const navigate = useNavigate()
  const { token } = useAuthStore()
  const [insights, setInsights] = useState<Insight[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    if (!token) navigate('/login')
    else load()
  }, [token, navigate])

  const load = async () => {
    try {
      setLoading(true)
      const response = await insightsAPI.getInsights()

      const insightsList: Insight[] = Array.isArray(response?.insights)
        ? response.insights.map((insight: any, index: number) => ({
          id: String(insight._id || insight.id || `${insight.type || 'insight'}-${insight.title || 'item'}-${index}`),
          type: insight.type || 'tip',
          title: insight.title || 'Insight',
          description: insight.description || '',
          action: typeof insight.action === 'string' ? insight.action.trim() : '',
          priority: insight.priority || 'medium',
          metric: insight.metric || '',
          icon: insight.icon || '💡'
        }))
        : []

      setInsights(insightsList)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load insights'
      console.error('Error loading insights:', error)
      setToast({ message, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="app-sidebar-layout" style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a' }}>
        <Sidebar />
        <div className="app-sidebar-content" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'warning':
        return { bg: 'rgba(249,115,22,0.1)', border: '#f97316', textColor: '#fbbf24', accentColor: '#f97316', label: 'Warning' }
      case 'alert':
        return { bg: 'rgba(239,68,68,0.1)', border: '#ef4444', textColor: '#fca5a5', accentColor: '#ef4444', label: 'Alert' }
      case 'tip':
        return { bg: 'rgba(59,130,246,0.1)', border: '#3b82f6', textColor: '#93c5fd', accentColor: '#3b82f6', label: 'Tip' }
      case 'success':
        return { bg: 'rgba(16,185,129,0.1)', border: '#10b981', textColor: '#86efac', accentColor: '#10b981', label: 'Success' }
      default:
        return { bg: 'rgba(124,58,237,0.1)', border: '#7c3aed', textColor: '#c4b5fd', accentColor: '#7c3aed', label: 'Info' }
    }
  }

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return '🔴 High Priority'
      case 'medium':
        return '🟡 Medium Priority'
      case 'low':
        return '🟢 Low Priority'
      default:
        return 'Info'
    }
  }

  const highPriorityCount = insights.filter(i => i.priority === 'high').length
  const mediumPriorityCount = insights.filter(i => i.priority === 'medium').length

  return (
    <div className="app-sidebar-layout" style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar />
      <div className="app-sidebar-content" style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px', animation: 'fadeIn 0.6s ease-out' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>
            🧠 Smart Insights
          </h1>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>
            AI-powered recommendations to optimize your finances
          </p>
        </div>

        {/* Priority Summary */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '12px',
          marginBottom: '32px'
        }}>
          {/* High Priority */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(239,68,68,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '14px',
            padding: '16px',
            animation: 'slideIn 0.5s ease-out'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              🔴 High Priority
            </p>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#ef4444' }}>
              {highPriorityCount}
            </p>
            <p style={{ fontSize: '12px', color: '#fca5a5', marginTop: '4px' }}>
              Needs attention
            </p>
          </div>

          {/* Medium Priority */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(249,115,22,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1px solid rgba(249,115,22,0.3)',
            borderRadius: '14px',
            padding: '16px',
            animation: 'slideIn 0.6s ease-out 0.1s backwards'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              🟡 Medium Priority
            </p>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#f97316' }}>
              {mediumPriorityCount}
            </p>
            <p style={{ fontSize: '12px', color: '#fbbf24', marginTop: '4px' }}>
              Worth considering
            </p>
          </div>

          {/* Total Insights */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1px solid rgba(124,58,237,0.3)',
            borderRadius: '14px',
            padding: '16px',
            animation: 'slideIn 0.6s ease-out 0.2s backwards'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              💡 Total Insights
            </p>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#7c3aed' }}>
              {insights.length}
            </p>
            <p style={{ fontSize: '12px', color: '#c4b5fd', marginTop: '4px' }}>
              Available
            </p>
          </div>
        </div>

        {/* Insights Grid */}
        <div style={{
          display: 'grid',
          gap: '16px'
        }}>
          {insights.map((insight, idx) => {
            const config = getTypeConfig(insight.type)

            return (
              <div
                key={insight.id}
                style={{
                  background: `linear-gradient(135deg, ${config.bg} 0%, rgba(26,31,58,0.8) 100%)`,
                  border: `1.5px solid ${config.border}60`,
                  borderRadius: '16px',
                  padding: '20px',
                  display: 'grid',
                  gridTemplateColumns: 'auto minmax(0, 1fr)',
                  gap: '16px',
                  alignItems: 'center',
                  animation: `slideIn 0.5s ease-out ${idx * 0.05}s backwards`,
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
                  ;(e.currentTarget as HTMLDivElement).style.borderColor = config.border
                  ;(e.currentTarget as HTMLDivElement).style.boxShadow = `0 10px 30px ${config.border}30`
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                  ;(e.currentTarget as HTMLDivElement).style.borderColor = `${config.border}60`
                  ;(e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
                }}
              >
                {/* Icon */}
                <div style={{
                  fontSize: '32px',
                  minWidth: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {insight.icon}
                </div>

                {/* Content */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#f1f5f9', margin: 0 }}>
                      {insight.title}
                    </h3>
                    <div style={{
                      background: config.accentColor + '20',
                      border: `1px solid ${config.accentColor}`,
                      borderRadius: '6px',
                      padding: '2px 8px',
                      fontSize: '11px',
                      fontWeight: '600',
                      color: config.textColor
                    }}>
                      {getPriorityLabel(insight.priority)}
                    </div>
                  </div>

                  <p style={{ fontSize: '13px', color: '#94a3b8', margin: '0 0 8px 0', lineHeight: '1.5' }}>
                    {insight.description}
                  </p>

                  {insight.metric && <div style={{
                    background: `${config.accentColor}20`,
                    border: `1px solid ${config.accentColor}40`,
                    borderRadius: '8px',
                    padding: '8px 12px',
                    display: 'inline-block'
                  } as React.CSSProperties}>
                    <p style={{ fontSize: '12px', fontWeight: '600', color: config.textColor, margin: 0 }}>
                      {insight.metric}
                    </p>
                  </div>}
                  {insight.action && (
                    <p style={{ fontSize: '12px', color: config.textColor, margin: '10px 0 0' }}>
                      Suggested next step: {insight.action}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
          {insights.length === 0 && (
            <div style={{
              background: 'rgba(26,31,58,0.8)',
              border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: '16px',
              padding: '32px',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '16px', fontWeight: '600', color: '#f1f5f9', marginBottom: '8px' }}>
                No insights available yet
              </p>
              <p style={{ fontSize: '13px', color: '#94a3b8' }}>
                Add transactions and budgets to get recommendations based on your records.
              </p>
            </div>
          )}
        </div>

        {insights.length > 0 && <div style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(6,182,212,0.1) 100%)',
          border: '1px solid rgba(124,58,237,0.3)',
          borderRadius: '20px',
          padding: '28px',
          marginTop: '32px',
          backdropFilter: 'blur(10px)',
          animation: 'slideIn 0.6s ease-out 0.5s backwards'
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
            <span style={{ fontSize: '32px' }}>🤖</span>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>
                Suggested focus
              </h3>
              <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: '1.6', marginBottom: '12px' }}>
                {highPriorityCount > 0
                  ? `Review your ${highPriorityCount} high-priority ${highPriorityCount === 1 ? 'insight' : 'insights'} first.`
                  : 'Review the recommendations above and choose the actions that fit your goals.'}
              </p>
            </div>
          </div>
        </div>}
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
