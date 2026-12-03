import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'
import { comparisonAPI } from '../api/comparisonAPI'
import Toast from '../components/Toast'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

interface MonthData {
  month: string
  total: number
  categories: Record<string, number>
}

export default function ExpenseComparison() {
  const navigate = useNavigate()
  const { token } = useAuthStore()
  const [month1, setMonth1] = useState('November')
  const [month2, setMonth2] = useState('December')
  const [comparison, setComparison] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  const categoryIcons: Record<string, string> = {
    food: '🍔',
    transport: '🚗',
    entertainment: '🎮',
    utilities: '⚡',
    shopping: '🛍️',
    health: '💊',
    education: '📚',
    other: '📌'
  }

  useEffect(() => {
    if (!token) navigate('/login')
    else load()
  }, [token, navigate, month1, month2])

  const load = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await comparisonAPI.getComparison()

      const categories = ['food', 'transport', 'entertainment', 'utilities', 'shopping', 'health', 'education', 'other']

      const monthData1: MonthData = {
        month: month1,
        total: response?.summary?.total || 0,
        categories: response?.categories || {}
      }

      const monthData2: MonthData = {
        month: month2,
        total: response?.summary?.total || 0,
        categories: response?.categories || {}
      }

      const comparison: Record<string, any> = {}
      categories.forEach(cat => {
        const val1 = monthData1.categories[cat] || 0
        const val2 = monthData2.categories[cat] || 0
        const diff = val2 - val1
        const percentage = val1 > 0 ? ((diff / val1) * 100).toFixed(1) : '0'

        comparison[cat] = {
          month1: val1,
          month2: val2,
          difference: diff,
          percentage: parseFloat(percentage),
          icon: categoryIcons[cat]
        }
      })

      setComparison({
        month1: monthData1,
        month2: monthData2,
        comparison
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load comparison'
      console.error('Error loading comparison:', error)
      setError(message)
      setToast({ message, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a' }}>
        <Sidebar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  const categoryNames = Object.keys(comparison?.comparison || {}).sort(
    (a, b) => Math.abs((comparison?.comparison[b]?.percentage || 0)) - Math.abs((comparison?.comparison[a]?.percentage || 0))
  )

  return (
    <div style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar />
      <div style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px', animation: 'fadeIn 0.6s ease-out' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>
            📊 Expense Comparison
          </h1>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>
            Compare your spending across two months
          </p>
        </div>

        {/* Month Selectors */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '20px',
          marginBottom: '32px'
        }}>
          {/* Month 1 Selector */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.08) 100%)',
            border: '1px solid rgba(124,58,237,0.2)',
            borderRadius: '16px',
            padding: '20px'
          }}>
            <label style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>
              First Month
            </label>
            <select
              value={month1}
              onChange={(e) => setMonth1(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(26,31,58,0.8)',
                border: '1px solid rgba(124,58,237,0.3)',
                borderRadius: '10px',
                padding: '12px',
                color: '#f1f5f9',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              {months.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#7c3aed', marginTop: '12px' }}>
              ₹{comparison?.month1?.total?.toLocaleString('en-IN')}
            </p>
          </div>

          {/* Month 2 Selector */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.08) 100%)',
            border: '1px solid rgba(124,58,237,0.2)',
            borderRadius: '16px',
            padding: '20px'
          }}>
            <label style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>
              Second Month
            </label>
            <select
              value={month2}
              onChange={(e) => setMonth2(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(26,31,58,0.8)',
                border: '1px solid rgba(124,58,237,0.3)',
                borderRadius: '10px',
                padding: '12px',
                color: '#f1f5f9',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              {months.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#7c3aed', marginTop: '12px' }}>
              ₹{comparison?.month2?.total?.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Overall Comparison */}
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
                Month-on-Month Change
              </p>
              <p style={{ fontSize: '36px', fontWeight: '700', color: (comparison?.month2?.total || 0) > (comparison?.month1?.total || 0) ? '#ef4444' : '#10b981' }}>
                {(comparison?.month2?.total || 0) > (comparison?.month1?.total || 0) ? '📈' : '📉'}{' '}
                {Math.abs(((comparison?.month2?.total || 0) - (comparison?.month1?.total || 0)) / (comparison?.month1?.total || 1) * 100).toFixed(1)}%
              </p>
            </div>
            <div style={{
              background: (comparison?.month2?.total || 0) > (comparison?.month1?.total || 0) ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
              border: `1px solid ${(comparison?.month2?.total || 0) > (comparison?.month1?.total || 0) ? '#ef4444' : '#10b981'}`,
              borderRadius: '16px',
              padding: '24px',
              textAlign: 'center',
              minWidth: '150px'
            }}>
              <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>Difference</p>
              <p style={{ fontSize: '24px', fontWeight: '700', color: (comparison?.month2?.total || 0) > (comparison?.month1?.total || 0) ? '#fca5a5' : '#86efac' }}>
                ₹{Math.abs((comparison?.month2?.total || 0) - (comparison?.month1?.total || 0)).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {/* Category Comparison */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.05) 100%)',
          border: '1px solid rgba(124,58,237,0.2)',
          borderRadius: '20px',
          padding: '28px',
          backdropFilter: 'blur(10px)'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px' }}>
            Category Breakdown
          </h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '16px'
          }}>
            {categoryNames.map((category, idx) => {
              const data = comparison.comparison[category]
              const isIncrease = data.percentage > 0

              return (
                <div
                  key={category}
                  style={{
                    background: isIncrease ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)',
                    border: `1px solid ${isIncrease ? '#ef4444' : '#10b981'}40`,
                    borderRadius: '14px',
                    padding: '16px',
                    animation: `slideIn 0.5s ease-out ${idx * 0.05}s backwards`,
                    transition: 'all 0.3s',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = isIncrease ? '#ef4444' : '#10b981'
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = `${isIncrease ? '#ef4444' : '#10b981'}40`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '24px' }}>{data.icon}</span>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9', textTransform: 'capitalize' }}>
                        {category}
                      </span>
                    </div>
                    <div style={{
                      background: isIncrease ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)',
                      border: `1px solid ${isIncrease ? '#ef4444' : '#10b981'}`,
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: isIncrease ? '#fca5a5' : '#86efac'
                    }}>
                      {isIncrease ? '📈' : '📉'} {Math.abs(data.percentage)}%
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '12px'
                  }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>{month1}</p>
                      <p style={{ fontSize: '16px', fontWeight: '700', color: '#7c3aed' }}>
                        ₹{data.month1}
                      </p>
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>{month2}</p>
                      <p style={{ fontSize: '16px', fontWeight: '700', color: '#7c3aed' }}>
                        ₹{data.month2}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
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
        select {
          font-family: 'Inter', sans-serif;
        }
        select option {
          background: #1a1f3a;
          color: #f1f5f9;
        }
      `}</style>
    </div>
  )
}
