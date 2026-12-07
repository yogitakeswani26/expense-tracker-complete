import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { expensesAPI } from '../api/expenses'
import { EXPENSE_CATEGORIES } from '../config/categories'
import { classifyExpenseCategory, type ExpenseClassification } from '../utils/expenseClassification'
import { getSpendingOpportunities } from '../utils/spendingOpportunities'
import Toast from '../components/Toast'

interface Expense {
  id: string
  name: string
  amount: number
  category: string
  type: ExpenseClassification
  icon: string
  date: string
}

export default function NeedsVsWants() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [viewType, setViewType] = useState<'pie' | 'list' | 'suggestions'>('pie')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else load()
  }, [isAuthenticated, navigate])

  const load = async () => {
    try {
      const now = new Date()
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
      const data = await expensesAPI.getByDateRange(monthStart.toISOString(), monthEnd.toISOString())
      setExpenses(data.map((expense) => {
          const category = String(expense.main_category || expense.category || 'other')
          const normalizedCategory = category.toLowerCase()
          const categoryId = Object.entries(EXPENSE_CATEGORIES)
            .find(([id, config]) => id === normalizedCategory || config.label.toLowerCase() === normalizedCategory)?.[0]
            || normalizedCategory
          const config = EXPENSE_CATEGORIES[categoryId as keyof typeof EXPENSE_CATEGORIES]
          return {
            id: expense.id || expense._id || `${expense.date}-${expense.description}`,
            name: expense.description,
            amount: Number(expense.amount) || 0,
            category: categoryId,
            type: classifyExpenseCategory(categoryId),
            icon: config?.icon || '📦',
            date: expense.date,
          }
        }))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load expenses'
      console.error('Error loading expenses:', error)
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

  const needsAmount = expenses.filter(e => e.type === 'need').reduce((sum, e) => sum + e.amount, 0)
  const wantsAmount = expenses.filter(e => e.type === 'want').reduce((sum, e) => sum + e.amount, 0)
  const unclassifiedAmount = expenses.filter(e => e.type === 'unclassified').reduce((sum, e) => sum + e.amount, 0)
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0)

  const needsPercentage = totalAmount > 0 ? ((needsAmount / totalAmount) * 100).toFixed(1) : '0'
  const wantsPercentage = totalAmount > 0 ? ((wantsAmount / totalAmount) * 100).toFixed(1) : '0'
  const unclassifiedPercentage = totalAmount > 0 ? ((unclassifiedAmount / totalAmount) * 100).toFixed(1) : '0'

  const chartData = [
    { name: 'Needs', value: needsAmount, fill: '#10b981' },
    { name: 'Wants', value: wantsAmount, fill: '#f59e0b' },
    { name: 'Unclassified', value: unclassifiedAmount, fill: '#64748b' },
  ].filter((entry) => entry.value > 0)

  const spendingOpportunities = getSpendingOpportunities(expenses)

  return (
    <div className="app-sidebar-layout" style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar />
      <div className="app-sidebar-content" style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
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
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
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

          <div style={{
            background: 'linear-gradient(135deg, rgba(100,116,139,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1.5px solid rgba(100,116,139,0.4)',
            borderRadius: '16px',
            padding: '20px',
            animation: 'slideIn 0.6s ease-out 0.3s backwards'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              Unclassified
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: '#94a3b8' }}>
              ₹{unclassifiedAmount.toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '8px' }}>
              {unclassifiedPercentage}% of spending · review category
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
              {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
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
            {totalAmount > 0 ? (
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
            ) : (
              <p style={{ color: '#94a3b8', padding: '80px 0' }}>No expenses recorded this month.</p>
            )}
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
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <div style={{ width: '12px', height: '12px', background: '#64748b', borderRadius: '3px' }} />
                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>Unclassified</span>
                </div>
                <p style={{ fontSize: '16px', fontWeight: '700', color: '#94a3b8' }}>
                  {unclassifiedPercentage}%
                </p>
              </div>
            </div>
          </div>
        )}

        {/* List View */}
        {viewType === 'list' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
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
                {expenses.every((expense) => expense.type !== 'need') && (
                  <p style={{ color: '#94a3b8', fontSize: '13px' }}>No needs recorded this month.</p>
                )}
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
                {expenses.every((expense) => expense.type !== 'want') && (
                  <p style={{ color: '#94a3b8', fontSize: '13px' }}>No wants recorded this month.</p>
                )}
              </div>
            </div>

            <div style={{
              background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(100,116,139,0.08) 100%)',
              border: '1px solid rgba(100,116,139,0.2)',
              borderRadius: '20px',
              padding: '28px',
              backdropFilter: 'blur(10px)'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#94a3b8', marginBottom: '20px' }}>
                Unclassified spending
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {expenses.filter(e => e.type === 'unclassified').map((exp) => (
                  <div key={exp.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px',
                    background: 'rgba(100,116,139,0.1)',
                    borderRadius: '10px'
                  }}>
                    <span style={{ fontSize: '14px', color: '#f1f5f9' }}>{exp.icon} {exp.name}</span>
                    <span style={{ fontSize: '14px', fontWeight: '700', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                      ₹{exp.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
                {expenses.every((expense) => expense.type !== 'unclassified') && (
                  <p style={{ color: '#94a3b8', fontSize: '13px' }}>No unclassified spending this month.</p>
                )}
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
              💡 Where you could save this month
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {spendingOpportunities.wants.map((opportunity, idx) => {
                const categoryConfig = EXPENSE_CATEGORIES[opportunity.category as keyof typeof EXPENSE_CATEGORIES]
                const categoryLabel = categoryConfig?.label || opportunity.category
                return (
                  <div
                    key={opportunity.category}
                    style={{
                      background: 'linear-gradient(135deg, rgba(245,158,11,0.1) 0%, rgba(26,31,58,0.8) 100%)',
                      border: '1px solid rgba(245,158,11,0.3)',
                      borderRadius: '14px',
                      padding: '16px',
                      animation: `slideIn 0.5s ease-out ${idx * 0.1}s backwards`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '24px' }}>{categoryConfig?.icon || '📦'}</span>
                        <div>
                          <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9' }}>
                            {categoryLabel}
                          </p>
                          <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                            {opportunity.transactionCount} transactions this month
                          </p>
                        </div>
                      </div>
                      <p style={{ fontSize: '14px', fontWeight: '700', color: '#fbbf24', whiteSpace: 'nowrap' }}>
                        ₹{opportunity.amount.toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div style={{
                      background: 'rgba(16,185,129,0.1)',
                      border: '1px solid rgba(16,185,129,0.3)',
                      borderRadius: '10px',
                      padding: '12px',
                    }}>
                      <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                        Suggested 10% reduction target
                      </p>
                      <p style={{ fontSize: '18px', fontWeight: '700', color: '#34d399' }}>
                        About ₹{opportunity.targetSavings.toLocaleString('en-IN')} per month
                      </p>
                    </div>

                    <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }}>
                      Try setting a ₹{(opportunity.amount - opportunity.targetSavings).toLocaleString('en-IN')} limit for {categoryLabel.toLowerCase()} next month. This is a goal based on your recorded spending, not a guaranteed saving.
                    </p>
                  </div>
                )
              })}
            </div>

            {spendingOpportunities.targetSavings > 0 && (
              <p style={{ marginTop: '20px', padding: '14px', borderRadius: '10px', background: 'rgba(16,185,129,0.08)', color: '#a7f3d0', fontSize: '13px' }}>
                Potential target next month: about ₹{spendingOpportunities.targetSavings.toLocaleString('en-IN')}, based on this month&apos;s spending.
              </p>
            )}

            {spendingOpportunities.unclassified.length > 0 && (
              <div style={{ marginTop: '20px', padding: '16px', borderRadius: '12px', border: '1px solid rgba(148,163,184,0.3)', background: 'rgba(100,116,139,0.08)' }}>
                <h4 style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: '700', marginBottom: '8px' }}>
                  Review before cutting: unclassified spending
                </h4>
                <p style={{ color: '#94a3b8', fontSize: '12px', lineHeight: '1.5', marginBottom: '12px' }}>
                  These categories are not confidently marked as needs or wants, so no savings claim is made for them.
                </p>
                {spendingOpportunities.unclassified.map((category) => {
                  const categoryConfig = EXPENSE_CATEGORIES[category.category as keyof typeof EXPENSE_CATEGORIES]
                  return (
                    <div key={category.category} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '8px 0', color: '#cbd5e1', fontSize: '13px' }}>
                      <span>{categoryConfig?.label || category.category} · {category.transactionCount} transactions</span>
                      <strong>₹{category.amount.toLocaleString('en-IN')}</strong>
                    </div>
                  )
                })}
                <button
                  type="button"
                  onClick={() => navigate('/transactions')}
                  style={{ marginTop: '8px', border: '1px solid rgba(167,139,250,0.4)', borderRadius: '8px', background: 'rgba(124,58,237,0.2)', color: '#ddd6fe', padding: '8px 12px', fontWeight: '600', cursor: 'pointer' }}
                >
                  Review transactions
                </button>
              </div>
            )}

            {spendingOpportunities.wants.length === 0 && spendingOpportunities.unclassified.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <p style={{ fontSize: '36px', marginBottom: '12px' }}>✨</p>
                <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9' }}>No spending opportunities found for this month.</p>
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
