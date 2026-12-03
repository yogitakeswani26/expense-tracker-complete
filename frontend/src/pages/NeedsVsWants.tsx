import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

interface Expense {
  id: string
  name: string
  amount: number
  category: string
  type: 'need' | 'want'
  icon: string
}

export default function NeedsVsWants() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [viewType, setViewType] = useState<'pie' | 'list' | 'suggestions'>('pie')

  const needsCategories = ['food', 'utilities', 'health', 'transport', 'education']
  const wantsCategories = ['entertainment', 'shopping']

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
    if (!isAuthenticated) navigate('/login')
    else load()
  }, [isAuthenticated, navigate])

  const load = async () => {
    try {
      // Mock expenses data
      const mockExpenses: Expense[] = [
        // Needs
        { id: '1', name: 'Groceries', amount: 2500, category: 'food', type: 'need', icon: '🍔' },
        { id: '2', name: 'Electricity Bill', amount: 1200, category: 'utilities', type: 'need', icon: '⚡' },
        { id: '3', name: 'Medical Checkup', amount: 500, category: 'health', type: 'need', icon: '💊' },
        { id: '4', name: 'Metro Pass', amount: 1300, category: 'transport', type: 'need', icon: '🚗' },
        { id: '5', name: 'College Fees', amount: 25000, category: 'education', type: 'need', icon: '📚' },
        { id: '6', name: 'Lunch', amount: 350, category: 'food', type: 'need', icon: '🍔' },

        // Wants
        { id: '7', name: 'Netflix Subscription', amount: 199, category: 'entertainment', type: 'want', icon: '🎮' },
        { id: '8', name: 'New T-Shirt', amount: 1200, category: 'shopping', type: 'want', icon: '🛍️' },
        { id: '9', name: 'Movie Tickets', amount: 600, category: 'entertainment', type: 'want', icon: '🎮' },
        { id: '10', name: 'Gaming Console', amount: 35000, category: 'shopping', type: 'want', icon: '🛍️' },
        { id: '11', name: 'Coffee', amount: 150, category: 'entertainment', type: 'want', icon: '🎮' }
      ]
      setExpenses(mockExpenses)
    } catch (error) {
      console.error('Error loading expenses:', error)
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

  const needsAmount = expenses.filter(e => e.type === 'need').reduce((sum, e) => sum + e.amount, 0)
  const wantsAmount = expenses.filter(e => e.type === 'want').reduce((sum, e) => sum + e.amount, 0)
  const totalAmount = needsAmount + wantsAmount

  const needsPercentage = totalAmount > 0 ? ((needsAmount / totalAmount) * 100).toFixed(1) : '0'
  const wantsPercentage = totalAmount > 0 ? ((wantsAmount / totalAmount) * 100).toFixed(1) : '0'

  const chartData = [
    { name: 'Needs', value: needsAmount, fill: '#10b981' },
    { name: 'Wants', value: wantsAmount, fill: '#f59e0b' }
  ]

  // Suggestions for cutting wants
  const wantsList = expenses.filter(e => e.type === 'want').sort((a, b) => b.amount - a.amount)

  return (
    <div style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px', animation: 'fadeIn 0.6s ease-out' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>
            🎯 Needs vs Wants
          </h1>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>
            Analyze your spending between essentials and luxuries
          </p>
        </div>

        {/* Summary Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          {/* Needs Card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1.5px solid rgba(16,185,129,0.4)',
            borderRadius: '16px',
            padding: '20px',
            animation: 'slideIn 0.5s ease-out'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              Essential Needs
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: '#10b981' }}>
              ₹{needsAmount.toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize: '12px', color: '#86efac', marginTop: '8px' }}>
              {needsPercentage}% of spending
            </p>
          </div>

          {/* Wants Card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1.5px solid rgba(245,158,11,0.4)',
            borderRadius: '16px',
            padding: '20px',
            animation: 'slideIn 0.6s ease-out 0.1s backwards'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              Luxury Wants
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: '#f59e0b' }}>
              ₹{wantsAmount.toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize: '12px', color: '#fcd34d', marginTop: '8px' }}>
              {wantsPercentage}% of spending
            </p>
          </div>

          {/* Total Card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1.5px solid rgba(124,58,237,0.4)',
            borderRadius: '16px',
            padding: '20px',
            animation: 'slideIn 0.6s ease-out 0.2s backwards'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              Total Spending
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: '#7c3aed' }}>
              ₹{totalAmount.toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize: '12px', color: '#c4b5fd', marginTop: '8px' }}>
              This month
            </p>
          </div>
        </div>

        {/* View Toggle */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '32px'
        }}>
          {(['pie', 'list', 'suggestions'] as const).map(view => (
            <button
              key={view}
              onClick={() => setViewType(view)}
              style={{
                background: viewType === view ? 'linear-gradient(135deg, #7c3aed, #06b6d4)' : 'rgba(124,58,237,0.1)',
                border: viewType === view ? 'none' : '1px solid rgba(124,58,237,0.3)',
                borderRadius: '10px',
                padding: '10px 20px',
                color: viewType === view ? 'white' : '#7c3aed',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s',
                textTransform: 'capitalize'
              }}
              onMouseEnter={(e) => {
                if (viewType !== view) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.2)'
                }
              }}
              onMouseLeave={(e) => {
                if (viewType !== view) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.1)'
                }
              }}
            >
              {view === 'pie' && '📊 Chart'}
              {view === 'list' && '📋 List'}
              {view === 'suggestions' && '💡 Tips'}
            </button>
          ))}
        </div>

        {/* Pie Chart View */}
        {viewType === 'pie' && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.05) 100%)',
            border: '1px solid rgba(124,58,237,0.2)',
            borderRadius: '20px',
            padding: '28px',
            backdropFilter: 'blur(10px)',
            animation: 'slideIn 0.6s ease-out',
            textAlign: 'center'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px' }}>
              Spending Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '24px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <div style={{ width: '12px', height: '12px', background: '#10b981', borderRadius: '3px' }} />
                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>Needs</span>
                </div>
                <p style={{ fontSize: '16px', fontWeight: '700', color: '#10b981' }}>
                  {needsPercentage}%
                </p>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <div style={{ width: '12px', height: '12px', background: '#f59e0b', borderRadius: '3px' }} />
                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>Wants</span>
                </div>
                <p style={{ fontSize: '16px', fontWeight: '700', color: '#f59e0b' }}>
                  {wantsPercentage}%
                </p>
              </div>
            </div>
          </div>
        )}

        {/* List View */}
        {viewType === 'list' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px'
          }}>
            {/* Needs List */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(16,185,129,0.08) 100%)',
              border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: '20px',
              padding: '28px',
              backdropFilter: 'blur(10px)',
              animation: 'slideIn 0.6s ease-out'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#10b981', marginBottom: '20px' }}>
                ✓ Essential Needs
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {expenses.filter(e => e.type === 'need').map((exp, idx) => (
                  <div
                    key={exp.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      background: 'rgba(16,185,129,0.1)',
                      borderRadius: '10px',
                      animation: `slideIn 0.5s ease-out ${idx * 0.05}s backwards`
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '20px' }}>{exp.icon}</span>
                      <span style={{ fontSize: '14px', color: '#f1f5f9', fontWeight: '500' }}>
                        {exp.name}
                      </span>
                    </div>
                    <span style={{ fontSize: '14px', fontWeight: '700', color: '#10b981' }}>
                      ₹{exp.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Wants List */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(245,158,11,0.08) 100%)',
              border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: '20px',
              padding: '28px',
              backdropFilter: 'blur(10px)',
              animation: 'slideIn 0.6s ease-out 0.2s backwards'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f59e0b', marginBottom: '20px' }}>
                💎 Luxury Wants
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {expenses.filter(e => e.type === 'want').map((exp, idx) => (
                  <div
                    key={exp.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      background: 'rgba(245,158,11,0.1)',
                      borderRadius: '10px',
                      animation: `slideIn 0.5s ease-out ${idx * 0.05}s backwards`
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '20px' }}>{exp.icon}</span>
                      <span style={{ fontSize: '14px', color: '#f1f5f9', fontWeight: '500' }}>
                        {exp.name}
                      </span>
                    </div>
                    <span style={{ fontSize: '14px', fontWeight: '700', color: '#f59e0b' }}>
                      ₹{exp.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Suggestions View */}
        {viewType === 'suggestions' && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(245,158,11,0.08) 100%)',
            border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: '20px',
            padding: '28px',
            backdropFilter: 'blur(10px)',
            animation: 'slideIn 0.6s ease-out'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '24px' }}>
              💡 Smart Suggestions to Cut Spending
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {wantsList.map((expense, idx) => {
                const savingsPotential = (expense.amount * 0.3).toFixed(0)

                return (
                  <div
                    key={expense.id}
                    style={{
                      background: 'linear-gradient(135deg, rgba(239,68,68,0.1) 0%, rgba(26,31,58,0.8) 100%)',
                      border: '1px solid rgba(239,68,68,0.3)',
                      borderRadius: '14px',
                      padding: '16px',
                      animation: `slideIn 0.5s ease-out ${idx * 0.1}s backwards`,
                      transition: 'all 0.3s'
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '24px' }}>{expense.icon}</span>
                        <div>
                          <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9' }}>
                            {expense.name}
                          </p>
                          <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                            Current: ₹{expense.amount}
                          </p>
                        </div>
                      </div>
                      <div style={{
                        background: 'rgba(239,68,68,0.2)',
                        border: '1px solid #ef4444',
                        borderRadius: '8px',
                        padding: '6px 12px'
                      }}>
                        <p style={{ fontSize: '12px', fontWeight: '600', color: '#ef4444' }}>
                          Reduce by 30%
                        </p>
                      </div>
                    </div>

                    <div style={{
                      background: 'rgba(16,185,129,0.1)',
                      border: '1px solid rgba(16,185,129,0.3)',
                      borderRadius: '10px',
                      padding: '12px',
                      marginBottom: '12px'
                    }}>
                      <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                        Monthly Savings Potential
                      </p>
                      <p style={{ fontSize: '18px', fontWeight: '700', color: '#10b981' }}>
                        ₹{savingsPotential} per month
                      </p>
                    </div>

                    <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }}>
                      📌 Try cutting back on {expense.name.toLowerCase()} by 30%. Consider alternatives or doing it less frequently.
                    </p>
                  </div>
                )
              })}
            </div>

            {wantsList.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px'
              }}>
                <p style={{ fontSize: '36px', marginBottom: '12px' }}>✨</p>
                <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9' }}>
                  No wants to suggest!
                </p>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  You're spending very wisely
                </p>
              </div>
            )}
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
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
