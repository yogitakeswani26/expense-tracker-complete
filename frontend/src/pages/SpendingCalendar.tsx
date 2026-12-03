import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'
import { calendarAPI } from '../api/calendarAPI'
import Toast from '../components/Toast'

interface DayExpense {
  date: number
  amount: number
  transactions: number
}

export default function SpendingCalendar() {
  const navigate = useNavigate()
  const { token } = useAuthStore()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [dayExpenses, setDayExpenses] = useState<Record<number, DayExpense>>({})
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  useEffect(() => {
    if (!token) navigate('/login')
    else load()
  }, [token, navigate, currentMonth])

  const load = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await calendarAPI.getMonthExpenses(currentMonth.getMonth() + 1, currentMonth.getFullYear())

      const expenses: Record<number, DayExpense> = {}
      const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate()

      for (let i = 1; i <= daysInMonth; i++) {
        expenses[i] = {
          date: i,
          amount: response?.calendar?.[i]?.total || 0,
          transactions: response?.calendar?.[i]?.count || 0
        }
      }

      setDayExpenses(expenses)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load calendar'
      console.error('Error loading calendar:', error)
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

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay()
  const previousMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)

  const maxExpense = Math.max(...Object.values(dayExpenses).map(d => d.amount))
  const minExpense = Math.min(...Object.values(dayExpenses).map(d => d.amount))

  const getHeatmapColor = (amount: number) => {
    const percentage = (amount - minExpense) / (maxExpense - minExpense)

    if (percentage < 0.25) return { bg: 'rgba(16,185,129,0.2)', border: '#10b981' }
    if (percentage < 0.5) return { bg: 'rgba(34,197,94,0.2)', border: '#22c55e' }
    if (percentage < 0.75) return { bg: 'rgba(249,115,22,0.2)', border: '#f97316' }
    return { bg: 'rgba(239,68,68,0.2)', border: '#ef4444' }
  }

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
    setSelectedDay(null)
  }

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
    setSelectedDay(null)
  }

  const selectedDayData = selectedDay ? dayExpenses[selectedDay] : null

  return (
    <div style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar />
      <div style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px', animation: 'fadeIn 0.6s ease-out' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>
            📆 Spending Calendar
          </h1>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>
            Heat map view of your daily spending
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
          {/* Calendar */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.05) 100%)',
            border: '1px solid rgba(124,58,237,0.2)',
            borderRadius: '20px',
            padding: '28px',
            backdropFilter: 'blur(10px)',
            animation: 'slideIn 0.6s ease-out'
          }}>
            {/* Month Navigation */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <button
                onClick={handlePrevMonth}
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
              <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9', textAlign: 'center', flex: 1 }}>
                {months[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </h2>
              <button
                onClick={handleNextMonth}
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

            {/* Day Headers */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '8px',
              marginBottom: '12px'
            }}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div
                  key={day}
                  style={{
                    textAlign: 'center',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#94a3b8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    padding: '8px'
                  }}
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '8px'
            }}>
              {/* Empty cells for days before month starts */}
              {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  style={{
                    aspectRatio: '1',
                    background: 'transparent'
                  }}
                />
              ))}

              {/* Calendar days */}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1
                const dayData = dayExpenses[day]
                const colors = getHeatmapColor(dayData.amount)
                const isSelected = selectedDay === day

                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDay(isSelected ? null : day)}
                    style={{
                      aspectRatio: '1',
                      background: colors.bg,
                      border: `2px solid ${isSelected ? '#7c3aed' : colors.border}80`,
                      borderRadius: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      padding: '8px',
                      textAlign: 'center',
                      transition: 'all 0.3s',
                      animation: `slideIn 0.4s ease-out ${(idx % 7) * 0.03}s backwards`
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.1)'
                      ;(e.currentTarget as HTMLDivElement).style.borderColor = '#7c3aed'
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)'
                        ;(e.currentTarget as HTMLDivElement).style.borderColor = `${colors.border}80`
                      }
                    }}
                  >
                    <p style={{ fontSize: '14px', fontWeight: '700', color: '#f1f5f9', margin: 0 }}>
                      {day}
                    </p>
                    <p style={{ fontSize: '10px', color: '#94a3b8', margin: '2px 0 0 0' }}>
                      ₹{dayData.amount}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Legend */}
            <div style={{
              display: 'flex',
              gap: '16px',
              marginTop: '32px',
              paddingTop: '20px',
              borderTop: '1px solid rgba(124,58,237,0.2)',
              flexWrap: 'wrap'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '20px', height: '20px', background: 'rgba(16,185,129,0.3)', borderRadius: '4px' }} />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Low Spend</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '20px', height: '20px', background: 'rgba(34,197,94,0.3)', borderRadius: '4px' }} />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Medium</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '20px', height: '20px', background: 'rgba(249,115,22,0.3)', borderRadius: '4px' }} />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>High</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '20px', height: '20px', background: 'rgba(239,68,68,0.3)', borderRadius: '4px' }} />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Very High</span>
              </div>
            </div>
          </div>

          {/* Day Details Sidebar */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.08) 100%)',
            border: '1px solid rgba(124,58,237,0.2)',
            borderRadius: '20px',
            padding: '24px',
            height: 'fit-content',
            animation: 'slideIn 0.6s ease-out 0.2s backwards'
          }}>
            {selectedDayData ? (
              <>
                <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
                  Selected Day
                </p>
                <h3 style={{ fontSize: '28px', fontWeight: '700', color: '#7c3aed', marginBottom: '20px' }}>
                  {selectedDay}
                </h3>

                <div style={{
                  background: 'rgba(124,58,237,0.1)',
                  border: '1px solid rgba(124,58,237,0.3)',
                  borderRadius: '12px',
                  padding: '16px',
                  marginBottom: '16px'
                }}>
                  <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Total Spent</p>
                  <p style={{ fontSize: '24px', fontWeight: '700', color: '#7c3aed' }}>
                    ₹{selectedDayData.amount}
                  </p>
                </div>

                <div style={{
                  background: 'rgba(16,185,129,0.1)',
                  border: '1px solid rgba(16,185,129,0.3)',
                  borderRadius: '12px',
                  padding: '16px'
                }}>
                  <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Transactions</p>
                  <p style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
                    {selectedDayData.transactions}
                  </p>
                </div>

                <button
                  style={{
                    width: '100%',
                    marginTop: '20px',
                    background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '12px',
                    color: 'white',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'
                    ;(e.currentTarget as HTMLButtonElement).style.boxShadow = '0 10px 30px rgba(124,58,237,0.3)'
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
                    ;(e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'
                  }}
                >
                  View Details
                </button>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <p style={{ fontSize: '36px', marginBottom: '12px' }}>📅</p>
                <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9', marginBottom: '8px' }}>
                  Select a day
                </p>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Click on any date to view details
                </p>
              </div>
            )}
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
      `}</style>
    </div>
  )
}
