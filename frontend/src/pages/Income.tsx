import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import CategorySelector from '../components/CategorySelector'
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { incomeAPI } from '../api/income'
import { useAuthStore } from '../store/authStore'
import { getIncomeSourceConfig } from '../config/categories'
import type { Income } from '../types'

export default function IncomePage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [incomes, setIncomes] = useState<Income[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [form, setForm] = useState({ amount: '', source: 'salary', notes: '' })
  const [formError, setFormError] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadIncomes()
  }, [isAuthenticated, navigate])

  const loadIncomes = async () => {
    try {
      const res = await incomeAPI.getAll()
      setIncomes(res.incomes || [])
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    try {
      await incomeAPI.create({
        amount: parseFloat(form.amount),
        source: form.source,
        notes: form.notes,
        date: new Date().toISOString(),
      })
      setForm({ amount: '', source: 'salary', notes: '' })
      setShowForm(false)
      await loadIncomes()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not save income. Please try again.'
      console.error('Failed to create income:', error)
      setFormError(message)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this income entry?')) {
      setActionError('')
      try {
        await incomeAPI.delete(id)
        await loadIncomes()
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Could not delete income. Please try again.'
        console.error('Failed to delete income:', error)
        setActionError(message)
      }
    }
  }

  // Calculate statistics
  const totalIncome = incomes.reduce((sum, inc) => sum + inc.amount, 0)

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const thisMonthIncome = incomes.filter(inc => {
    const date = new Date(inc.date)
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear
  }).reduce((sum, inc) => sum + inc.amount, 0)

  const averageIncome = incomes.length > 0 ? Math.round(totalIncome / incomes.length) : 0
  const highestIncome = incomes.length > 0 ? Math.max(...incomes.map(inc => inc.amount)) : 0

  // Filter incomes based on search
  const filteredIncomes = incomes.filter(inc =>
    inc.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inc.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inc.amount.toString().includes(searchQuery)
  )

  // Calculate income by source for pie chart
  const sourceData = Array.from(
    incomes.reduce((map, inc) => {
      const existing = map.get(inc.source) || { name: inc.source, value: 0 }
      existing.value += inc.amount
      return map.set(inc.source, existing)
    }, new Map()).values()
  )

  const COLORS = ['#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

  // Trending data - group by month
  const trendingData = Array.from(
    incomes.reduce((map, inc) => {
      const date = new Date(inc.date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const existing = map.get(monthKey) || { month: monthKey, income: 0 }
      existing.income += inc.amount
      return map.set(monthKey, existing)
    }, new Map()).values()
  ).sort((a, b) => a.month.localeCompare(b.month)).slice(-6)

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>

        {/* Header with Search */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', gap: '20px' }}>
          <div>
            <h1 style={{ fontSize: '36px', fontWeight: '900', color: 'white', margin: 0 }}>💵 Income Management</h1>
            <p style={{ color: '#9ca3af', marginTop: '4px', margin: 0 }}>Track and analyze all your income sources</p>
          </div>
          <input
            type="text"
            placeholder="🔍 Search by source or amount..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '2px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '10px',
              color: 'white',
              width: '320px',
              fontSize: '14px',
              transition: 'all 0.3s ease',
            }}
            onFocus={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
              e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.6)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
              e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)'
            }}
          />
        </div>

        {actionError && (
          <p role="alert" style={{ margin: '-16px 0 24px', border: '1px solid rgba(248,113,113,0.4)', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#fca5a5', padding: '12px', fontSize: '13px' }}>
            {actionError}
          </p>
        )}

        {/* Stat Cards - 4 columns */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
          {[
            { icon: '💰', label: 'Total Income', value: totalIncome, gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', border: '2px solid rgba(16, 185, 129, 0.4)' },
            { icon: '📅', label: 'This Month', value: thisMonthIncome, gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', border: '2px solid rgba(6, 182, 212, 0.4)' },
            { icon: '📊', label: 'Average Income', value: averageIncome, gradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)', border: '2px solid rgba(37, 99, 235, 0.4)' },
            { icon: '⭐', label: 'Highest Single', value: highestIncome, gradient: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', border: '2px solid rgba(139, 92, 246, 0.4)' },
          ].map((card, i) => (
            <div
              key={i}
              style={{
                background: card.gradient,
                border: card.border,
                borderRadius: '16px',
                padding: '24px',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
              }}
              onMouseEnter={(e: any) => {
                e.currentTarget.style.transform = 'translateY(-8px)'
                e.currentTarget.style.boxShadow = '0 24px 50px rgba(0, 0, 0, 0.4)'
              }}
              onMouseLeave={(e: any) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.3)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '28px' }}>{card.icon}</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(255, 255, 255, 0.8)', background: 'rgba(255, 255, 255, 0.2)', padding: '4px 8px', borderRadius: '6px' }}>↑ 12%</span>
              </div>
              <p style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '12px', fontWeight: '600', margin: 0, marginBottom: '8px' }}>{card.label}</p>
              <h3 style={{ fontSize: '28px', fontWeight: '900', color: 'white', margin: 0 }}>
                ₹{card.value.toLocaleString('en-IN')}
              </h3>
            </div>
          ))}
        </div>

        {/* Middle Section - Pie Chart & Bar Chart */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
          {/* Income by Source - Pie Chart */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(255, 255, 255, 0.03) 100%)',
            border: '2px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '16px',
            padding: '24px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
          }}>
            <h3 style={{ color: 'white', fontWeight: 'bold', margin: 0, marginBottom: '16px', fontSize: '16px' }}>📊 Income by Source</h3>
            {sourceData.length > 0 ? (
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <ResponsiveContainer width="40%" height={250}>
                  <PieChart>
                    <Pie data={sourceData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value">
                      {sourceData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1 }}>
                  {sourceData.map((item, idx) => {
                    const config = getIncomeSourceConfig(item.name)
                    return (
                      <div key={idx} style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '12px', height: '12px', borderRadius: '2px', backgroundColor: COLORS[idx % COLORS.length] }}></div>
                          <span style={{ fontSize: '14px', marginRight: '4px' }}>{config?.icon || '💰'}</span>
                          <span style={{ color: '#e5e7eb', fontSize: '13px' }}>{config?.label || item.name}</span>
                        </div>
                        <span style={{ color: '#10b981', fontWeight: '700', fontSize: '13px' }}>₹{item.value.toLocaleString('en-IN')}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <p style={{ color: '#9ca3af', textAlign: 'center', paddingTop: '20px' }}>No income data yet</p>
            )}
          </div>

          {/* Top Income Sources - Bar Chart */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.12) 0%, rgba(255, 255, 255, 0.03) 100%)',
            border: '2px solid rgba(37, 99, 235, 0.3)',
            borderRadius: '16px',
            padding: '24px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
          }}>
            <h3 style={{ color: 'white', fontWeight: 'bold', margin: 0, marginBottom: '16px', fontSize: '16px' }}>📈 Top Income Sources</h3>
            {sourceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={sourceData.sort((a, b) => b.value - a.value).slice(0, 5)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: 'white',
                    }}
                  />
                  <Bar dataKey="value" fill="#06b6d4" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ color: '#9ca3af', textAlign: 'center', paddingTop: '20px' }}>No income data yet</p>
            )}
          </div>
        </div>

        {/* Income Trends */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.12) 0%, rgba(255, 255, 255, 0.03) 100%)',
          border: '2px solid rgba(168, 85, 247, 0.3)',
          borderRadius: '16px',
          padding: '24px',
          backdropFilter: 'blur(10px)',
          marginBottom: '32px',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
        }}>
          <h3 style={{ color: 'white', fontWeight: 'bold', margin: 0, marginBottom: '16px', fontSize: '16px' }}>📉 Income Trends (Last 6 Months)</h3>
          {trendingData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: 'white',
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 6 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: '#9ca3af', textAlign: 'center', paddingTop: '20px' }}>No trend data yet</p>
          )}
        </div>

        {/* Quick Add Button */}
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '14px 28px',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontWeight: '700',
            fontSize: '15px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            marginBottom: '24px',
            boxShadow: '0 12px 40px rgba(16, 185, 129, 0.3)',
          }}
          onMouseEnter={(e: any) => {
            e.currentTarget.style.transform = 'scale(1.05)'
            e.currentTarget.style.boxShadow = '0 20px 50px rgba(16, 185, 129, 0.4)'
          }}
          onMouseLeave={(e: any) => {
            e.currentTarget.style.transform = 'scale(1)'
            e.currentTarget.style.boxShadow = '0 12px 40px rgba(16, 185, 129, 0.3)'
          }}
        >
          ➕ Quick Add Income
        </button>

        {/* Add Form Modal */}
        {showForm && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(255, 255, 255, 0.03) 100%)',
            border: '2px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '16px',
            padding: '24px',
            backdropFilter: 'blur(10px)',
            marginBottom: '32px',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
          }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'white', margin: 0, marginBottom: '16px' }}>➕ Add New Income</h2>
            {formError && (
              <p role="alert" style={{ margin: '0 0 16px', border: '1px solid rgba(248,113,113,0.4)', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#fca5a5', padding: '12px', fontSize: '13px' }}>
                {formError}
              </p>
            )}
            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <input
                type="number"
                placeholder="Amount"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                step="0.01"
                style={{
                  gridColumn: '1 / 2',
                  padding: '12px 14px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '2px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px',
                  transition: 'all 0.3s ease',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.6)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)'
                }}
                required
              />
              <div style={{ gridColumn: '2 / 3' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#d1d5db', marginBottom: '6px', fontWeight: '500' }}>Income Source</label>
                <CategorySelector
                  mode="income"
                  selectedCategory={form.source}
                  onCategoryChange={(source) => setForm({ ...form, source })}
                />
              </div>
              <textarea
                placeholder="Notes (optional)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                style={{
                  gridColumn: '1 / -1',
                  padding: '12px 14px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '2px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px',
                  minHeight: '80px',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  transition: 'all 0.3s ease',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.6)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)'
                }}
              />
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px' }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)',
                  }}
                  onMouseEnter={(e: any) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 12px 30px rgba(16, 185, 129, 0.4)'
                  }}
                  onMouseLeave={(e: any) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.3)'
                  }}
                >
                  💾 Save Income
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                  }}
                >
                  ✕ Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Recent Income Entries Table */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(255, 255, 255, 0.03) 100%)',
          border: '2px solid rgba(16, 185, 129, 0.3)',
          borderRadius: '16px',
          padding: '20px',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
        }}>
          <h3 style={{ color: 'white', fontWeight: 'bold', margin: 0, marginBottom: '16px', fontSize: '16px' }}>📋 Recent Income Entries</h3>
          {filteredIncomes.length === 0 ? (
            <p style={{ color: '#9ca3af', textAlign: 'center', paddingTop: '24px', paddingBottom: '24px' }}>
              {searchQuery ? '🔍 No income entries match your search' : '📭 No income recorded yet'}
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.25) 0%, rgba(16, 185, 129, 0.12) 100%)', borderBottom: '2px solid rgba(16, 185, 129, 0.3)' }}>
                    <th style={{ textAlign: 'left', padding: '16px', color: 'white', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</th>
                    <th style={{ textAlign: 'left', padding: '16px', color: 'white', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Source</th>
                    <th style={{ textAlign: 'left', padding: '16px', color: 'white', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notes</th>
                    <th style={{ textAlign: 'right', padding: '16px', color: 'white', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Amount</th>
                    <th style={{ textAlign: 'center', padding: '16px', color: 'white', fontWeight: '700', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIncomes.slice().reverse().map((inc) => (
                    <tr
                      key={inc.id}
                      style={{
                        borderBottom: '1px solid rgba(16, 185, 129, 0.15)',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(16, 185, 129, 0.08)'
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'
                      }}
                    >
                      <td style={{ padding: '14px 16px', color: '#d1d5db', fontSize: '13px' }}>
                        {new Date(inc.date).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td style={{ padding: '14px 16px', color: 'white', fontSize: '13px', fontWeight: '600' }}>
                        <span style={{
                          background: getIncomeSourceConfig(inc.source)?.bgColor || 'rgba(16, 185, 129, 0.15)',
                          border: `1px solid ${getIncomeSourceConfig(inc.source)?.color?.split(' ')[0] === 'from-green-500' ? 'rgba(16, 185, 129, 0.4)' : getIncomeSourceConfig(inc.source)?.color?.split(' ')[0] === 'from-blue-500' ? 'rgba(37, 99, 235, 0.4)' : getIncomeSourceConfig(inc.source)?.color?.split(' ')[0] === 'from-purple-500' ? 'rgba(168, 85, 247, 0.4)' : 'rgba(255, 255, 255, 0.2)'}`,
                          padding: '6px 10px',
                          borderRadius: '8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontWeight: '600'
                        }}>
                          <span style={{ fontSize: '14px' }}>{getIncomeSourceConfig(inc.source)?.icon || '💰'}</span>
                          {getIncomeSourceConfig(inc.source)?.label || inc.source}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', color: '#d1d5db', fontSize: '13px', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{inc.notes || '—'}</td>
                      <td style={{ padding: '14px 16px', textAlign: 'right', color: '#10b981', fontSize: '13px', fontWeight: '700' }}>+₹{inc.amount.toLocaleString('en-IN')}</td>
                      <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                        <button
                          onClick={() => handleDelete(inc.id)}
                          style={{
                            backgroundColor: 'transparent',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: '#fca5a5',
                            cursor: 'pointer',
                            fontSize: '14px',
                            transition: 'all 0.2s ease',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            fontWeight: '600',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)'
                            e.currentTarget.style.transform = 'scale(1.05)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent'
                            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)'
                            e.currentTarget.style.transform = 'scale(1)'
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  )
}
