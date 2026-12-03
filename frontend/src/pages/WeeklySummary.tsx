import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'
import { weeklyAPI } from '../api/weeklyAPI'
import Toast from '../components/Toast'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface DayData {
  day: string
  date: string
  income: number
  expense: number
}

export default function WeeklySummary() {
  const navigate = useNavigate()
  const { token } = useAuthStore()
  const [weekData, setWeekData] = useState<DayData[]>([])
  const [loading, setLoading] = useState(true)
  const [currentWeek, setCurrentWeek] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  useEffect(() => {
    if (!token) navigate('/login')
    else load()
  }, [token, navigate, currentWeek])

  const load = async () => {
    try {
      setLoading(true)
      setError(null)
      const today = new Date()
      const startDate = new Date(today)
      startDate.setDate(today.getDate() - today.getDay() + 1 + currentWeek * 7)

      const startDateStr = startDate.toISOString().split('T')[0]
      const endDate = new Date(startDate)
      endDate.setDate(startDate.getDate() + 6)
      const endDateStr = endDate.toISOString().split('T')[0]

      const response = await weeklyAPI.getSummary({ startDate: startDateStr, endDate: endDateStr })

      const weekDays: DayData[] = []

      for (let i = 0; i < 7; i++) {
        const date = new Date(startDate)
        date.setDate(startDate.getDate() + i)

        const dayName = days[i]
        const dateStr = date.toISOString().split('T')[0]

        weekDays.push({
          day: dayName,
          date: dateStr,
          income: response?.summary?.income || 0,
          expense: response?.summary?.expense || 0
        })
      }

      setWeekData(weekDays)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load weekly data'
      console.error('Error loading week data:', error)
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

  const totalIncome = weekData.reduce((sum, d) => sum + d.income, 0)
  const totalExpense = weekData.reduce((sum, d) => sum + d.expense, 0)
  const weekSavings = totalIncome - totalExpense

  const getWeekLabel = () => {
    const today = new Date()
    const startDate = new Date(today)
    startDate.setDate(today.getDate() - today.getDay() + 1 + currentWeek * 7)

    const endDate = new Date(startDate)
    endDate.setDate(startDate.getDate() + 6)

    const start = startDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
    const end = endDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
    return `${start} - ${end}`
  }

  return (
    <div style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar />
      <div style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px', animation: 'fadeIn 0.6s ease-out' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>
            📅 Weekly Summary
          </h1>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>
            Your 7-day spending breakdown
          </p>
        </div>

        {/* Week Selector */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
          background: 'linear-gradient(135deg, rgba(124,58,237,0.1) 0%, rgba(26,31,58,0.8) 100%)',
          border: '1px solid rgba(124,58,237,0.2)',
          borderRadius: '16px',
          padding: '16px 24px',
          backdropFilter: 'blur(10px)',
          animation: 'slideIn 0.5s ease-out'
        }}>
          <button
            onClick={() => setCurrentWeek(currentWeek - 1)}
            style={{
              background: 'rgba(124,58,237,0.2)',
              border: '1px solid rgba(124,58,237,0.5)',
              borderRadius: '10px',
              padding: '8px 16px',
              color: '#7c3aed',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.3)'
              ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.2)'
              ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
            }}
          >
            ← Previous
          </button>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
              Week of
            </p>
            <p style={{ fontSize: '18px', fontWeight: '700', color: '#f1f5f9' }}>
              {getWeekLabel()}
            </p>
          </div>
          <button
            onClick={() => setCurrentWeek(currentWeek + 1)}
            style={{
              background: 'rgba(124,58,237,0.2)',
              border: '1px solid rgba(124,58,237,0.5)',
              borderRadius: '10px',
              padding: '8px 16px',
              color: '#7c3aed',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.3)'
              ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.2)'
              ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
            }}
          >
            Next →
          </button>
        </div>

        {/* Summary Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          {/* Income Card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1.5px solid rgba(16,185,129,0.4)',
            borderRadius: '16px',
            padding: '20px',
            animation: 'slideIn 0.5s ease-out'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              📈 Total Income
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: '#10b981' }}>
              ₹{totalIncome.toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize: '12px', color: '#86efac', marginTop: '8px' }}>
              +10.5% from last week
            </p>
          </div>

          {/* Expense Card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(239,68,68,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1.5px solid rgba(239,68,68,0.4)',
            borderRadius: '16px',
            padding: '20px',
            animation: 'slideIn 0.6s ease-out 0.1s backwards'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              📉 Total Expense
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: '#ef4444' }}>
              ₹{totalExpense.toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize: '12px', color: '#fca5a5', marginTop: '8px' }}>
              +5.2% from last week
            </p>
          </div>

          {/* Savings Card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1.5px solid rgba(124,58,237,0.4)',
            borderRadius: '16px',
            padding: '20px',
            animation: 'slideIn 0.6s ease-out 0.2s backwards'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              💎 Week Savings
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: weekSavings > 0 ? '#a78bfa' : '#fca5a5' }}>
              ₹{weekSavings.toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize: '12px', color: weekSavings > 0 ? '#c4b5fd' : '#fca5a5', marginTop: '8px' }}>
              {weekSavings > 0 ? '✓' : '✗'} {weekSavings > 0 ? 'On track' : 'Over budget'}
            </p>
          </div>
        </div>

        {/* Bar Chart */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.05) 100%)',
          border: '1px solid rgba(124,58,237,0.2)',
          borderRadius: '20px',
          padding: '28px',
          marginBottom: '32px',
          backdropFilter: 'blur(10px)',
          animation: 'slideIn 0.6s ease-out 0.3s backwards'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px' }}>
            Daily Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="day" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  background: '#1a1f3a',
                  border: '1px solid rgba(124,58,237,0.5)',
                  borderRadius: '12px'
                }}
                labelStyle={{ color: '#f1f5f9' }}
              />
              <Legend />
              <Bar dataKey="income" fill="#10b981" radius={[8, 8, 0, 0]} />
              <Bar dataKey="expense" fill="#ef4444" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Day-wise Details */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '12px'
        }}>
          {weekData.map((day, idx) => (
            <div
              key={day.day}
              style={{
                background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.08) 100%)',
                border: '1px solid rgba(124,58,237,0.2)',
                borderRadius: '14px',
                padding: '16px',
                textAlign: 'center',
                transition: 'all 0.3s',
                animation: `slideIn 0.5s ease-out ${idx * 0.05}s backwards`,
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
                ;(e.currentTarget as HTMLDivElement).style.borderColor = '#7c3aed'
                ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 10px 30px rgba(124,58,237,0.2)'
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                ;(e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(124,58,237,0.2)'
                ;(e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
              }}
            >
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9', marginBottom: '8px' }}>
                {day.day}
              </p>
              <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
                {day.date}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '10px', color: '#10b981', textTransform: 'uppercase', marginBottom: '2px' }}>
                    In
                  </p>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: '#10b981' }}>
                    ₹{day.income}
                  </p>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '10px', color: '#ef4444', textTransform: 'uppercase', marginBottom: '2px' }}>
                    Out
                  </p>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: '#ef4444' }}>
                    ₹{day.expense}
                  </p>
                </div>
              </div>
            </div>
          ))}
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
      `}</style>
    </div>
  )
}
