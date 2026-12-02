import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { expensesAPI } from '../api/expenses'
import { useAuthStore } from '../store/authStore'

export default function Transactions() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [expenses, setExpenses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'food',
    date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadExpenses()
  }, [isAuthenticated, navigate])

  const loadExpenses = async () => {
    try {
      const data = await expensesAPI.getAll()
      setExpenses(data)
    } catch (e) {
      console.error('Failed to load expenses:', e)
    } finally {
      setLoading(false)
    }
  }

  const handleAddExpense = async (e: any) => {
    e.preventDefault()
    if (!formData.description || !formData.amount) return
    try {
      await expensesAPI.create({
        ...formData,
        amount: parseFloat(formData.amount),
        date: new Date(formData.date).toISOString()
      })
      setFormData({ description: '', amount: '', category: 'food', date: new Date().toISOString().split('T')[0] })
      setShowForm(false)
      await loadExpenses()
    } catch (e) {
      console.error('Failed to add expense:', e)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await expensesAPI.delete(id)
      await loadExpenses()
    } catch (e) {
      console.error('Failed to delete expense:', e)
    }
  }

  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = exp.description.toLowerCase().includes(search.toLowerCase()) ||
      exp.amount.toString().includes(search)
    const matchesCategory = filterCategory === 'all' || exp.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const categories = ['food', 'transport', 'entertainment', 'utilities', 'shopping', 'other']
  const totalSpent = filteredExpenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0)
  const avgTransaction = filteredExpenses.length > 0 ? totalSpent / filteredExpenses.length : 0
  const categoryBreakdown = categories.map(cat => ({
    name: cat.charAt(0).toUpperCase() + cat.slice(1),
    count: filteredExpenses.filter(exp => exp.category === cat).length,
    total: filteredExpenses.filter(exp => exp.category === cat).reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0)
  }))

  if (loading) return <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27' }}><Sidebar /><div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div></div></div>

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1600px', margin: '0 auto' }}>

          {/* HEADER */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '48px', fontWeight: '900', color: 'white', margin: 0, marginBottom: '8px' }}>
              💳 Transactions
            </h1>
            <p style={{ fontSize: '16px', color: '#9ca3af', margin: 0 }}>
              Manage and track all your expenses
            </p>
          </div>

          {/* STAT CARDS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
            {[
              { icon: '💸', label: 'Total Spent', value: totalSpent, color: 'from-red-500 to-red-700', borderColor: 'border-red-400/50' },
              { icon: '📊', label: 'Transactions', value: filteredExpenses.length, color: 'from-blue-500 to-blue-700', borderColor: 'border-blue-400/50' },
              { icon: '📈', label: 'Average', value: avgTransaction, color: 'from-purple-500 to-purple-700', borderColor: 'border-purple-400/50' },
              { icon: '🎯', label: 'This Month', value: filteredExpenses.filter(e => new Date(e.date).getMonth() === new Date().getMonth()).length, color: 'from-cyan-500 to-cyan-700', borderColor: 'border-cyan-400/50' },
            ].map((card, i) => (
              <div key={i} style={{
                background: `linear-gradient(135deg, ${card.color} 0%, rgba(255, 255, 255, 0.05) 100%)`,
                border: `2px solid ${card.borderColor}`,
                borderRadius: '20px',
                padding: '24px',
                backdropFilter: 'blur(10px)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span style={{ fontSize: '32px' }}>{card.icon}</span>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#86efac', background: 'rgba(34, 197, 94, 0.3)', padding: '6px 10px', borderRadius: '6px' }}>
                    ✓
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: '#d1d5db', fontWeight: '600', marginBottom: '4px', margin: 0 }}>
                  {card.label}
                </p>
                <h3 style={{ fontSize: '28px', fontWeight: '900', color: 'white', margin: 0 }}>
                  {typeof card.value === 'number' && card.value > 100 ? `₹${card.value.toLocaleString('en-IN')}` : card.value}
                </h3>
              </div>
            ))}
          </div>

          {/* FILTERS & ADD BUTTON */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', flex: 1 }}>
              <input
                type="text"
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '2px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={{
                  padding: '12px 16px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '2px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '14px',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              style={{
                background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 24px',
                color: 'white',
                fontWeight: '700',
                cursor: 'pointer',
                fontSize: '14px',
                transition: 'all 0.3s ease'
              }}
            >
              + Add Expense
            </button>
          </div>

          {/* ADD FORM */}
          {showForm && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(139, 92, 246, 0.2)',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '24px',
              backdropFilter: 'blur(10px)'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: 'white', margin: '0 0 16px 0' }}>Add New Expense</h3>
              <form onSubmit={handleAddExpense} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                <input
                  type="text"
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{
                    padding: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />
                <input
                  type="number"
                  placeholder="Amount"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  style={{
                    padding: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  style={{
                    padding: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '12px',
                    cursor: 'pointer',
                    outline: 'none'
                  }}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  style={{
                    padding: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />
                <button type="submit" style={{ background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', padding: '12px', cursor: 'pointer', fontWeight: '700', fontSize: '12px' }}>
                  Save
                </button>
              </form>
            </div>
          )}

          {/* TRANSACTIONS TABLE */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(255, 255, 255, 0.02) 100%)',
            border: '2px solid rgba(99, 102, 241, 0.2)',
            borderRadius: '16px',
            overflow: 'hidden',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: 'rgba(99, 102, 241, 0.2)', borderBottom: '2px solid rgba(99, 102, 241, 0.2)' }}>
                  <th style={{ padding: '16px', textAlign: 'left', color: 'white', fontWeight: '700', fontSize: '12px' }}>Description</th>
                  <th style={{ padding: '16px', textAlign: 'left', color: 'white', fontWeight: '700', fontSize: '12px' }}>Category</th>
                  <th style={{ padding: '16px', textAlign: 'left', color: 'white', fontWeight: '700', fontSize: '12px' }}>Amount</th>
                  <th style={{ padding: '16px', textAlign: 'left', color: 'white', fontWeight: '700', fontSize: '12px' }}>Date</th>
                  <th style={{ padding: '16px', textAlign: 'center', color: 'white', fontWeight: '700', fontSize: '12px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#9ca3af' }}>
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map((exp, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(99, 102, 241, 0.1)' }}>
                      <td style={{ padding: '16px', color: 'white', fontSize: '14px' }}>{exp.description}</td>
                      <td style={{ padding: '16px', color: '#d1d5db', fontSize: '14px' }}>{exp.category}</td>
                      <td style={{ padding: '16px', color: '#fca5a5', fontSize: '14px', fontWeight: '700' }}>−₹{(parseFloat(exp.amount) || 0).toLocaleString('en-IN')}</td>
                      <td style={{ padding: '16px', color: '#9ca3af', fontSize: '12px' }}>{new Date(exp.date).toLocaleDateString()}</td>
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        <button
                          onClick={() => handleDelete(exp._id || exp.id)}
                          style={{
                            background: 'rgba(239, 68, 68, 0.2)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '6px',
                            padding: '6px 12px',
                            color: '#fca5a5',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* CATEGORY BREAKDOWN */}
          <div style={{ marginTop: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', margin: '0 0 16px 0' }}>📊 Category Breakdown</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {categoryBreakdown.map((cat, i) => (
                <div key={i} style={{
                  background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(255, 255, 255, 0.02) 100%)',
                  border: '2px solid rgba(168, 85, 247, 0.2)',
                  borderRadius: '12px',
                  padding: '16px',
                  backdropFilter: 'blur(10px)'
                }}>
                  <p style={{ fontSize: '12px', color: '#d1d5db', fontWeight: '600', margin: 0 }}>{cat.name}</p>
                  <p style={{ fontSize: '20px', fontWeight: '900', color: 'white', margin: '8px 0 4px 0' }}>₹{cat.total.toLocaleString('en-IN')}</p>
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>{cat.count} transactions</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
