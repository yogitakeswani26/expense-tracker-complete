import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'
import { moneyLeakAPI } from '../api/moneyLeakAPI'
import type { MoneyLeakSubscription } from '../api/moneyLeakAPI'
import Toast from '../components/Toast'
import { EXPENSE_CATEGORIES } from '../config/categories'

interface LeakItem {
  category: string
  icon: string
  transactionCount: number
  dailyAverage: number
  monthlyImpact: number
  color: string
}

export default function MoneyLeakDetector() {
  const navigate = useNavigate()
  const { token } = useAuthStore()
  const [leaks, setLeaks] = useState<LeakItem[]>([])
  const [subscriptions, setSubscriptions] = useState<MoneyLeakSubscription[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    if (!token) navigate('/login')
    else load()
  }, [token, navigate])

  const load = async () => {
    try {
      setLoading(true)
      const response = await moneyLeakAPI.analyze(500, 10)

      if (!Array.isArray(response?.data)) throw new Error('Invalid money leak response')
      const leakData: LeakItem[] = response.data.map((leak: {
        category: string
        count: number
        totalAmount: number
        monthlyImpact: number
      }) => {
        const categoryName = String(leak.category || 'Other')
        const normalizedCategory = categoryName.toLowerCase()
        const config = Object.entries(EXPENSE_CATEGORIES).find(
          ([id, category]) => id === normalizedCategory || category.label.toLowerCase() === normalizedCategory
        )?.[1]
        const monthlyImpact = Number(leak.monthlyImpact) || 0

        return {
          category: categoryName,
          icon: config?.icon || '📌',
          transactionCount: Number(leak.count) || 0,
          dailyAverage: monthlyImpact / 30,
          monthlyImpact,
          color: config?.solidColor || '#6b7280',
        }
      }).sort((a: LeakItem, b: LeakItem) => b.monthlyImpact - a.monthlyImpact)

      setLeaks(leakData)
      setSubscriptions(Array.isArray(response.subscriptions) ? response.subscriptions : [])
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load money leaks'
      console.error('Error loading leaks:', error)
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

  const totalSmallExpenseSpend = leaks.reduce((sum, leak) => sum + leak.monthlyImpact, 0)
  const monthlySubscriptionCommitments = subscriptions.reduce((sum, subscription) => sum + subscription.monthlyAmount, 0)

  return (
    <div className="app-sidebar-layout" style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar />
      <div className="app-sidebar-content" style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px', animation: 'fadeIn 0.6s ease-out' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>
            💧 Money Leak Detector
          </h1>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>
            Find daily habits turning into monthly drains
          </p>
        </div>

        {/* Savings Summary */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(6,182,212,0.1) 100%)',
          border: '1px solid rgba(124,58,237,0.3)',
          borderRadius: '20px',
          padding: '28px',
          marginBottom: '32px',
          backdropFilter: 'blur(10px)',
          animation: 'slideIn 0.6s ease-out'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
                Small-expense spend · last 30 days
              </p>
              <h2 style={{ fontSize: '48px', fontWeight: '700', background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                ₹{totalSmallExpenseSpend.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </h2>
            </div>
            <div style={{ fontSize: '64px', animation: 'float 3s ease-in-out infinite' }}>💰</div>
          </div>
        </div>

        <section
          aria-label="Recurring subscription commitments"
          style={{
            border: '1px solid rgba(6,182,212,0.3)',
            borderRadius: '20px',
            padding: '24px',
            marginBottom: '32px',
            background: 'linear-gradient(135deg, rgba(6,182,212,0.1), rgba(26,31,58,0.65))',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'start', gap: '12px', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#f1f5f9' }}>Recurring subscriptions</h2>
              <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                Active subscriptions, converted to a monthly equivalent. Separate from recorded expenses.
              </p>
            </div>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#67e8f9' }}>
              ₹{monthlySubscriptionCommitments.toLocaleString('en-IN', { maximumFractionDigits: 2 })}<span style={{ fontSize: '13px', color: '#94a3b8' }}>/month</span>
            </p>
          </div>
          {subscriptions.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '12px' }}>
              {subscriptions.map((subscription) => (
                <div key={subscription.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', borderRadius: '12px', background: 'rgba(15,23,42,0.75)', padding: '14px' }}>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9' }}>{subscription.name}</p>
                    <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'capitalize', marginTop: '3px' }}>{subscription.frequency} · {subscription.category}</p>
                  </div>
                  <p style={{ whiteSpace: 'nowrap', fontSize: '14px', fontWeight: '700', color: '#67e8f9' }}>
                    ₹{subscription.monthlyAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}/mo
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '13px', color: '#94a3b8' }}>No active subscriptions tracked.</p>
          )}
        </section>

        {/* Leaks Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '20px'
        }}>
          {leaks.map((leak, idx) => (
            <div
              key={leak.category}
              style={{
                background: `linear-gradient(135deg, rgba(26,31,58,0.8) 0%, ${leak.color}15 100%)`,
                border: `1.5px solid ${leak.color}40`,
                borderRadius: '16px',
                padding: '20px',
                transition: 'all 0.3s',
                animation: `slideIn 0.5s ease-out ${idx * 0.1}s backwards`,
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-8px)'
                ;(e.currentTarget as HTMLDivElement).style.borderColor = leak.color
                ;(e.currentTarget as HTMLDivElement).style.boxShadow = `0 20px 40px ${leak.color}30`
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                ;(e.currentTarget as HTMLDivElement).style.borderColor = `${leak.color}40`
                ;(e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
              }}
            >
              {/* Background glow effect */}
              <div style={{
                position: 'absolute',
                top: '-50%',
                right: '-20%',
                width: '200px',
                height: '200px',
                background: `radial-gradient(circle, ${leak.color}20 0%, transparent 70%)`,
                borderRadius: '50%',
                pointerEvents: 'none'
              }} />

              <div style={{ position: 'relative', zIndex: 1 }}>
                {/* Category Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ fontSize: '28px' }}>{leak.icon}</div>
                    <div>
                      <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9', textTransform: 'capitalize' }}>
                        {leak.category}
                      </p>
                      <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                        Daily average
                      </p>
                    </div>
                  </div>
                  <div style={{
                    background: 'rgba(124,58,237,0.1)',
                    border: '1px solid rgba(124,58,237,0.5)',
                    padding: '4px 8px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#c4b5fd'
                  }}>
                    {leak.transactionCount} transactions
                  </div>
                </div>

                {/* Amount Section */}
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                    Daily Expense
                  </p>
                  <p style={{ fontSize: '24px', fontWeight: '700', color: leak.color }}>
                    ₹{leak.dailyAverage.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </p>
                </div>

                {/* CTA */}
                <div style={{
                  background: `${leak.color}20`,
                  border: `1px solid ${leak.color}60`,
                  borderRadius: '12px',
                  padding: '14px',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '12px', fontWeight: '600', color: leak.color }}>
                    ₹{leak.monthlyImpact.toLocaleString('en-IN', { maximumFractionDigits: 0 })} spent in the last 30 days
                  </p>
                  <p style={{ fontSize: '11px', color: `${leak.color}80`, marginTop: '4px' }}>
                    Review these small transactions for possible savings
                  </p>
                </div>

                {/* Progress bar */}
                <div style={{ marginTop: '12px', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${totalSmallExpenseSpend > 0 ? Math.min(100, (leak.monthlyImpact / totalSmallExpenseSpend) * 100) : 0}%`,
                    background: `linear-gradient(90deg, ${leak.color}, ${leak.color}80)`,
                    transition: 'width 0.5s ease-out'
                  }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {leaks.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            background: 'rgba(124,58,237,0.05)',
            borderRadius: '16px',
            border: '1px solid rgba(124,58,237,0.2)',
            marginTop: '40px'
          }}>
            <p style={{ fontSize: '48px', marginBottom: '12px' }}>📊</p>
            <p style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '8px' }}>
              No small expenses found
            </p>
            <p style={{ fontSize: '14px', color: '#94a3b8' }}>
              Add expenses of ₹500 or less to find small purchases that add up
            </p>
          </div>
        )}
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
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
