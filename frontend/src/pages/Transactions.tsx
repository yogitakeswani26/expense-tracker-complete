import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Toast, { showToast } from '../components/Toast'
import CategorySelector from '../components/CategorySelector'
import { expensesAPI } from '../api/expenses'
import { useAuthStore } from '../store/authStore'
import { eventBus, EVENTS } from '../utils/eventBus'
import { EXPENSE_CATEGORIES, getCategoryConfig } from '../config/categories'

export default function Transactions() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [expenses, setExpenses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterDays, setFilterDays] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'food',
    subcategory: '',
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

    // Validation
    if (!formData.description?.trim()) {
      alert('⚠️ Description is required')
      return
    }
    if (!formData.amount || isNaN(parseFloat(formData.amount))) {
      alert('⚠️ Please enter a valid amount')
      return
    }
    const amount = parseFloat(formData.amount)
    if (amount <= 0) {
      alert('⚠️ Amount must be greater than ₹0')
      return
    }

    try {
      const categoryConfig = getCategoryConfig(formData.category)
      const subcategoryConfig = categoryConfig?.subcategories.find(
        (subcategory) => subcategory.id === formData.subcategory
      )

      const newExpense = await expensesAPI.create({
        description: formData.description.trim(),
        amount: amount,
        category: formData.category,
        subcategory: formData.subcategory || undefined,
        main_category: categoryConfig?.label,
        sub_category: subcategoryConfig?.label,
        date: new Date(formData.date).toISOString()
      })

      setFormData({ description: '', amount: '', category: 'food', subcategory: '', date: new Date().toISOString().split('T')[0] })
      setShowForm(false)

      // Show success toast
      showToast(`✨ ${formData.description} - ₹${amount.toLocaleString('en-IN')} added!`, 'success')

      // Reload expenses
      await loadExpenses()

      // Emit event for real-time updates on other pages
      eventBus.emit(EVENTS.TRANSACTION_ADDED, newExpense)
      eventBus.emit(EVENTS.DATA_CHANGED, { type: 'transaction', action: 'added' })
    } catch (e: any) {
      console.error('Failed to add expense:', e)
      const details = e.response?.data?.details
      const validationDetails = Array.isArray(details)
        ? details
            .map((detail: { path?: string; message?: string }) =>
              [detail.path, detail.message].filter(Boolean).join(': ')
            )
            .filter(Boolean)
            .join('; ')
        : ''
      showToast(
        `Error: ${validationDetails || e.response?.data?.error || e.message || 'Failed to add expense'}`,
        'error'
      )
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this transaction?')) return
    try {
      await expensesAPI.delete(id)
      showToast('Transaction deleted', 'success')
      await loadExpenses()
      eventBus.emit(EVENTS.TRANSACTION_DELETED, { id })
      eventBus.emit(EVENTS.DATA_CHANGED, { type: 'transaction', action: 'deleted' })
    } catch (e: any) {
      console.error('Failed to delete expense:', e)
      showToast('Failed to delete transaction', 'error')
    }
  }

  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = exp.description.toLowerCase().includes(search.toLowerCase()) ||
      exp.amount.toString().includes(search)
    const matchesCategory = filterCategory === 'all'
      || exp.category === filterCategory
      || exp.main_category === EXPENSE_CATEGORIES[filterCategory as keyof typeof EXPENSE_CATEGORIES]?.label
    const matchesDate = filterDays === 0
      || new Date(exp.date) >= new Date(Date.now() - filterDays * 86400000)
    return matchesSearch && matchesCategory && matchesDate
  })

  const categories = Object.keys(EXPENSE_CATEGORIES)
  const categoryColors = Object.entries(EXPENSE_CATEGORIES).reduce((acc, [key, config]) => {
    acc[key] = {
      gradient: config.color,
      border: config.borderColor,
      icon: config.icon
    }
    return acc
  }, {} as Record<string, any>)

  const totalSpent = filteredExpenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0)
  const avgTransaction = filteredExpenses.length > 0 ? totalSpent / filteredExpenses.length : 0
  const thisMonthCount = filteredExpenses.filter(e => new Date(e.date).getMonth() === new Date().getMonth()).length
  const categoryBreakdown = categories.map((cat) => {
    const config = EXPENSE_CATEGORIES[cat as keyof typeof EXPENSE_CATEGORIES]
    const matchingExpenses = filteredExpenses.filter(
      (expense) => expense.category === cat || expense.main_category === config.label
    )
    return {
      id: cat,
      name: config.label,
      count: matchingExpenses.length,
      total: matchingExpenses.reduce((sum, expense) => sum + (parseFloat(expense.amount) || 0), 0),
      color: categoryColors[cat],
    }
  })

  if (loading) return <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27' }}><Sidebar /><div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div></div></div>

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Toast />
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1600px', margin: '0 auto' }}>

          {/* HEADER */}
          <div style={{ marginBottom: '40px' }}>
            <h1 style={{ fontSize: '48px', fontWeight: '900', color: 'white', margin: 0, marginBottom: '8px' }}>
              💳 Transactions
            </h1>
            <p style={{ fontSize: '16px', color: '#9ca3af', margin: 0 }}>
              Manage and track all your expenses
            </p>
          </div>

          {/* STAT CARDS - PREMIUM */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
            {[
              { icon: '💸', label: 'Total Spent', value: totalSpent, gradient: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)', border: '2px solid rgba(220, 38, 38, 0.3)' },
              { icon: '📊', label: 'Transactions', value: filteredExpenses.length, gradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)', border: '2px solid rgba(37, 99, 235, 0.3)' },
              { icon: '📈', label: 'Average', value: avgTransaction, gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)', border: '2px solid rgba(168, 85, 247, 0.3)' },
              { icon: '🎯', label: 'This Month', value: thisMonthCount, gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', border: '2px solid rgba(6, 182, 212, 0.3)' },
            ].map((card, i) => (
              <div key={i} style={{
                background: card.gradient,
                border: card.border,
                borderRadius: '20px',
                padding: '24px',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)'
                  e.currentTarget.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.4)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.3)'
                }}
              >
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
                  {card.label.includes('Total') || card.label.includes('Average')
                    ? `₹${Math.round(card.value).toLocaleString('en-IN')}`
                    : card.value}
                </h3>
              </div>
            ))}
          </div>

          {/* QUICK FILTERS - PREMIUM FEATURE */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            {[
              { label: '📅 7 Days', days: 7 },
              { label: '📆 30 Days', days: 30 },
              { label: '📊 90 Days', days: 90 },
              { label: '📈 All Time', days: 0 }
            ].map((filter) => (
              <button
                key={filter.days}
                onClick={() => setFilterDays(filter.days)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'rgba(124, 58, 237, 0.2)',
                  border: '1px solid rgba(124, 58, 237, 0.4)',
                  borderRadius: '8px',
                  color: '#c084fc',
                  opacity: filterDays === filter.days ? 1 : 0.75,
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(124, 58, 237, 0.3)'
                  e.currentTarget.style.borderColor = 'rgba(124, 58, 237, 0.6)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(124, 58, 237, 0.2)'
                  e.currentTarget.style.borderColor = 'rgba(124, 58, 237, 0.4)'
                }}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* FILTERS & ADD BUTTON - ENHANCED */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', flex: 1 }}>
              <input
                type="text"
                placeholder="🔍 Search transactions..."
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
                  outline: 'none',
                  transition: 'all 0.3s ease'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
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
                  outline: 'none',
                  transition: 'all 0.3s ease'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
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
                transition: 'all 0.3s ease',
                boxShadow: '0 8px 24px rgba(124, 58, 237, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)'
                e.currentTarget.style.boxShadow = '0 12px 32px rgba(124, 58, 237, 0.4)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(124, 58, 237, 0.3)'
              }}
            >
              ➕ Add Expense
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
              <form onSubmit={handleAddExpense} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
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
                    outline: 'none',
                    gridColumn: '1 / -1'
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
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: '#d1d5db', marginBottom: '6px', fontWeight: '500' }}>Category & Subcategory</label>
                  <CategorySelector
                    mode="expense"
                    selectedCategory={formData.category}
                    selectedSubcategory={formData.subcategory}
                    onCategoryChange={(cat) => setFormData((current) => ({ ...current, category: cat, subcategory: '' }))}
                    onSubcategoryChange={(subcat) => setFormData((current) => ({ ...current, subcategory: subcat }))}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    gridColumn: '1 / -1',
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px',
                    cursor: 'pointer',
                    fontWeight: '700',
                    fontSize: '12px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#059669'
                    e.currentTarget.style.transform = 'scale(1.02)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#10b981'
                    e.currentTarget.style.transform = 'scale(1)'
                  }}
                >
                  ✓ Save Expense
                </button>
              </form>
            </div>
          )}

          {/* TRANSACTIONS TABLE - PROFESSIONAL */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(255, 255, 255, 0.02) 100%)',
            border: '2px solid rgba(99, 102, 241, 0.2)',
            borderRadius: '16px',
            overflow: 'hidden',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: 'linear-gradient(90deg, rgba(99, 102, 241, 0.3) 0%, rgba(99, 102, 241, 0.1) 100%)', borderBottom: '2px solid rgba(99, 102, 241, 0.2)' }}>
                  <th style={{ padding: '20px 16px', textAlign: 'left', color: 'white', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Description</th>
                  <th style={{ padding: '20px 16px', textAlign: 'left', color: 'white', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Category</th>
                  <th style={{ padding: '20px 16px', textAlign: 'left', color: 'white', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Amount</th>
                  <th style={{ padding: '20px 16px', textAlign: 'left', color: 'white', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</th>
                  <th style={{ padding: '20px 16px', textAlign: 'center', color: 'white', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '64px', textAlign: 'center' }}>
                      <div style={{ color: '#9ca3af' }}>
                        <p style={{ fontSize: '36px', margin: '0 0 12px 0' }}>📭</p>
                        <p style={{ fontSize: '16px', fontWeight: '600', margin: '0 0 8px 0' }}>No transactions yet</p>
                        <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px' }}>Start tracking your spending by adding your first expense</p>
                        <button onClick={() => setShowForm(true)} style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>+ Add Expense</button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map((exp, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(99, 102, 241, 0.1)', transition: 'all 0.2s ease' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 0.05)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      }}
                    >
                      <td style={{ padding: '16px', color: 'white', fontSize: '14px' }}>{exp.description}</td>
                      <td style={{ padding: '16px', color: '#d1d5db', fontSize: '13px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span style={{
                            background: getCategoryConfig(exp.category)?.bgColor || 'rgba(168, 85, 247, 0.15)',
                            border: `1px solid ${getCategoryConfig(exp.category)?.solidColor || '#8b5cf6'}40`,
                            padding: '6px 10px',
                            borderRadius: '8px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            width: 'fit-content',
                            fontWeight: '600',
                            color: getCategoryConfig(exp.category)?.solidColor || '#8b5cf6'
                          }}>
                            <span style={{ fontSize: '14px' }}>{getCategoryConfig(exp.category)?.icon || '📦'}</span>
                            {getCategoryConfig(exp.category)?.label || exp.category}
                          </span>
                          {exp.subcategory && (
                            <span style={{
                              background: 'rgba(124, 58, 237, 0.1)',
                              border: '1px solid rgba(124, 58, 237, 0.3)',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              display: 'inline-block',
                              width: 'fit-content',
                              fontSize: '11px',
                              color: '#d1d5db',
                              fontWeight: '500'
                            }}>
                              └ {getCategoryConfig(exp.category)?.subcategories.find(s => s.id === exp.subcategory)?.label || exp.subcategory}
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '16px', color: '#fca5a5', fontSize: '14px', fontWeight: '700' }}>−₹{(parseFloat(exp.amount) || 0).toLocaleString('en-IN')}</td>
                      <td style={{ padding: '16px', color: '#9ca3af', fontSize: '13px' }}>{new Date(exp.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        <button
                          onClick={() => handleDelete(exp._id || exp.id)}
                          style={{
                            background: 'rgba(239, 68, 68, 0.2)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: '8px',
                            padding: '8px 14px',
                            color: '#fca5a5',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: '600',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.3)'
                            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)'
                            e.currentTarget.style.transform = 'scale(1.05)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'
                            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)'
                            e.currentTarget.style.transform = 'scale(1)'
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* CATEGORY BREAKDOWN - COLORFUL */}
          <div style={{ marginTop: '40px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: 'white', margin: '0 0 20px 0' }}>📊 Category Breakdown</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              {categoryBreakdown.filter(cat => cat.count > 0).length === 0 ? (
                <p style={{ color: '#6b7280', gridColumn: '1 / -1', textAlign: 'center', padding: '32px', fontSize: '14px' }}>No expenses in any category yet</p>
              ) : (
              categoryBreakdown.filter(cat => cat.count > 0).map((cat, i) => {
                const catConfig = getCategoryConfig(cat.id)
                return (
                  <div key={i} style={{
                    background: `linear-gradient(135deg, ${catConfig?.solidColor || '#8b5cf6'}20 0%, rgba(255, 255, 255, 0.03) 100%)`,
                    border: `2px solid ${catConfig?.solidColor || '#8b5cf6'}40`,
                    borderRadius: '16px',
                    padding: '20px',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-8px)'
                      e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.3)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.2)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <p style={{ fontSize: '12px', color: '#d1d5db', fontWeight: '700', margin: 0, letterSpacing: '0.5px' }}>{cat.name}</p>
                      <span style={{ fontSize: '24px' }}>{catConfig?.icon || cat.color.icon}</span>
                    </div>
                    <p style={{ fontSize: '24px', fontWeight: '900', color: catConfig?.solidColor || '#8b5cf6', margin: '8px 0 8px 0' }}>₹{cat.total.toLocaleString('en-IN')}</p>
                    <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0, fontWeight: '500' }}>{cat.count} transaction{cat.count !== 1 ? 's' : ''}</p>
                  </div>
                )
              }))}
            </div>
          </div>

          {/* INSIGHTS & TRENDS - PREMIUM FEATURE */}
          <div style={{ marginTop: '40px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {/* Highest Expense */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              backdropFilter: 'blur(10px)'
            }}>
              <h4 style={{ fontSize: '14px', color: '#d1d5db', fontWeight: '600', margin: '0 0 12px 0' }}>💰 Highest Expense</h4>
              {filteredExpenses.length > 0 ? (
                <>
                  <p style={{ fontSize: '20px', fontWeight: '900', color: '#fca5a5', margin: '0 0 8px 0' }}>
                    ₹{Math.max(...filteredExpenses.map(e => parseFloat(e.amount))).toLocaleString('en-IN')}
                  </p>
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
                    {filteredExpenses.find(e => parseFloat(e.amount) === Math.max(...filteredExpenses.map(e => parseFloat(e.amount))))?.description || 'N/A'}
                  </p>
                </>
              ) : (
                <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>No expenses yet</p>
              )}
            </div>

            {/* Top Category */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              backdropFilter: 'blur(10px)'
            }}>
              <h4 style={{ fontSize: '14px', color: '#d1d5db', fontWeight: '600', margin: '0 0 12px 0' }}>🎯 Top Category</h4>
              {categoryBreakdown.filter(c => c.count > 0).length > 0 ? (
                <>
                  <p style={{ fontSize: '20px', fontWeight: '900', color: '#86efac', margin: '0 0 8px 0' }}>
                    {categoryBreakdown.reduce((a, b) => a.total > b.total ? a : b).name}
                  </p>
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
                    ₹{categoryBreakdown.reduce((a, b) => a.total > b.total ? a : b).total.toLocaleString('en-IN')} spent
                  </p>
                </>
              ) : (
                <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>No expenses yet</p>
              )}
            </div>

            {/* Daily Average */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              backdropFilter: 'blur(10px)'
            }}>
              <h4 style={{ fontSize: '14px', color: '#d1d5db', fontWeight: '600', margin: '0 0 12px 0' }}>📈 Daily Average</h4>
              {filteredExpenses.length > 0 ? (
                <>
                  <p style={{ fontSize: '20px', fontWeight: '900', color: '#93c5fd', margin: '0 0 8px 0' }}>
                    ₹{Math.round(totalSpent / 30).toLocaleString('en-IN')}/day
                  </p>
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
                    Based on {filteredExpenses.length} transactions
                  </p>
                </>
              ) : (
                <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>No expenses yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
