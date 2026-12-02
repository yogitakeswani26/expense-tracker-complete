import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { incomeAPI } from '../api/income'
import { useAuthStore } from '../store/authStore'
import type { Income } from '../types'

export default function IncomePage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [incomes, setIncomes] = useState<Income[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [form, setForm] = useState({ amount: '', source: 'salary', notes: '' })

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
    } catch (err: any) {
      console.error(err)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this income entry?')) {
      try {
        await incomeAPI.delete(id)
        await loadIncomes()
      } catch (err: any) {
        console.error(err)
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

  // Colors for pie chart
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
    <div style={{ backgroundColor: '#0f172a', minHeight: '100vh', overflowY: 'auto' }}>
      <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>

        {/* Header with Search */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', gap: '20px' }}>
          <div>
            <h1 style={{ fontSize: '36px', fontWeight: '900', color: 'white', margin: 0 }}>💵 Income Management</h1>
            <p style={{ color: '#9ca3af', marginTop: '4px', margin: 0 }}>Track and analyze all your income sources</p>
          </div>
          <input
            type="text"
            placeholder="Search by source or amount..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '10px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '8px',
              color: 'white',
              width: '320px',
              fontSize: '14px',
            }}
          />
        </div>

        {/* Stat Cards - 4 columns */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
          {[
            { icon: '💰', label: 'Total Income', value: totalIncome, color: 'from-green-900/50' },
            { icon: '📅', label: 'This Month', value: thisMonthIncome, color: 'from-cyan-900/50' },
            { icon: '📊', label: 'Average Income', value: averageIncome, color: 'from-blue-900/50' },
            { icon: '⭐', label: 'Highest Single', value: highestIncome, color: 'from-purple-900/50' },
          ].map((card, i) => (
            <div
              key={i}
              style={{
                background: 'linear-gradient(to bottom right, rgba(31, 41, 55, 0.5), rgba(0, 0, 0, 0))',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '16px',
                padding: '20px',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255, 255, 255, 0.2)'
                (e.currentTarget as HTMLElement).style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255, 255, 255, 0.1)'
                (e.currentTarget as HTMLElement).style.boxShadow = 'none'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '24px' }}>{card.icon}</span>
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#86efac', background: 'rgba(34, 197, 94, 0.3)', padding: '4px 8px', borderRadius: '4px' }}>+8%</span>
              </div>
              <p style={{ color: '#d1d5db', fontSize: '12px', fontWeight: '600', margin: 0, marginBottom: '4px' }}>{card.label}</p>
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
            background: 'linear-gradient(to bottom right, rgba(31, 41, 55, 0.5), rgba(0, 0, 0, 0))',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '20px',
            backdropFilter: 'blur(10px)',
          }}>
            <h3 style={{ color: 'white', fontWeight: 'bold', margin: 0, marginBottom: '16px' }}>📊 Income by Source</h3>
            {sourceData.length > 0 ? (
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <ResponsiveContainer width="40%" height={250}>
                  <PieChart>
                    <Pie data={sourceData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value">
                      {sourceData.map((entry) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1 }}>
                  {sourceData.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '2px', backgroundColor: COLORS[idx % COLORS.length] }}></div>
                        <span style={{ color: '#e5e7eb', fontSize: '13px' }}>{item.name}</span>
                      </div>
                      <span style={{ color: '#10b981', fontWeight: '700', fontSize: '13px' }}>₹{item.value.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p style={{ color: '#9ca3af', textAlign: 'center', paddingTop: '20px' }}>No income data yet</p>
            )}
          </div>

          {/* Top Income Sources - Bar Chart */}
          <div style={{
            background: 'linear-gradient(to bottom right, rgba(31, 41, 55, 0.5), rgba(0, 0, 0, 0))',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '20px',
            backdropFilter: 'blur(10px)',
          }}>
            <h3 style={{ color: 'white', fontWeight: 'bold', margin: 0, marginBottom: '16px' }}>📈 Top Income Sources</h3>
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
          background: 'linear-gradient(to bottom right, rgba(31, 41, 55, 0.5), rgba(0, 0, 0, 0))',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          padding: '20px',
          backdropFilter: 'blur(10px)',
          marginBottom: '32px',
        }}>
          <h3 style={{ color: 'white', fontWeight: 'bold', margin: 0, marginBottom: '16px' }}>📉 Income Trends (Last 6 Months)</h3>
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
            backgroundColor: '#06b6d4',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '700',
            fontSize: '15px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            marginBottom: '24px',
            boxShadow: '0 10px 25px -5px rgba(6, 182, 212, 0.3)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = '#0891b2'
            (e.currentTarget as HTMLElement).style.boxShadow = '0 20px 25px -5px rgba(6, 182, 212, 0.4)'
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = '#06b6d4'
            (e.currentTarget as HTMLElement).style.boxShadow = '0 10px 25px -5px rgba(6, 182, 212, 0.3)'
          }}
        >
          ➕ Quick Add Income
        </button>

        {/* Add Form Modal */}
        {showForm && (
          <div style={{
            background: 'linear-gradient(to bottom right, rgba(31, 41, 55, 0.5), rgba(0, 0, 0, 0))',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '24px',
            backdropFilter: 'blur(10px)',
            marginBottom: '32px',
          }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'white', margin: 0, marginBottom: '16px' }}>Add New Income</h2>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <input
                type="number"
                placeholder="Amount"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                step="0.01"
                style={{
                  gridColumn: '1 / 2',
                  padding: '10px 14px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px',
                }}
                required
              />
              <input
                type="text"
                placeholder="Income Source (Salary, Freelance, etc.)"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                style={{
                  gridColumn: '2 / 3',
                  padding: '10px 14px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px',
                }}
                required
              />
              <textarea
                placeholder="Notes (optional)"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                style={{
                  gridColumn: '1 / -1',
                  padding: '10px 14px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px',
                  minHeight: '80px',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                }}
              />
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px' }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '10px',
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = '#059669'
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = '#10b981'
                  }}
                >
                  Save Income
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Recent Income Entries Table */}
        <div style={{
          background: 'linear-gradient(to bottom right, rgba(31, 41, 55, 0.5), rgba(0, 0, 0, 0))',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          padding: '20px',
          backdropFilter: 'blur(10px)',
        }}>
          <h3 style={{ color: 'white', fontWeight: 'bold', margin: 0, marginBottom: '16px' }}>📋 Recent Income Entries</h3>
          {filteredIncomes.length === 0 ? (
            <p style={{ color: '#9ca3af', textAlign: 'center', paddingTop: '20px', paddingBottom: '20px' }}>
              {searchQuery ? 'No income entries match your search' : 'No income recorded yet'}
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
                    <th style={{ textAlign: 'left', padding: '12px', color: '#d1d5db', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase' }}>Date</th>
                    <th style={{ textAlign: 'left', padding: '12px', color: '#d1d5db', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase' }}>Source</th>
                    <th style={{ textAlign: 'left', padding: '12px', color: '#d1d5db', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase' }}>Notes</th>
                    <th style={{ textAlign: 'right', padding: '12px', color: '#d1d5db', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase' }}>Amount</th>
                    <th style={{ textAlign: 'center', padding: '12px', color: '#d1d5db', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIncomes.slice().reverse().map((inc, idx) => (
                    <tr
                      key={inc.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'all 0.3s ease',
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'
                      }}
                    >
                      <td style={{ padding: '12px', color: '#e5e7eb', fontSize: '13px' }}>
                        {new Date(inc.date).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td style={{ padding: '12px', color: 'white', fontSize: '13px', fontWeight: '600' }}>{inc.source}</td>
                      <td style={{ padding: '12px', color: '#d1d5db', fontSize: '13px', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{inc.notes || '—'}</td>
                      <td style={{ padding: '12px', textAlign: 'right', color: '#10b981', fontSize: '13px', fontWeight: '700' }}>+₹{inc.amount.toLocaleString('en-IN')}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <button
                          onClick={() => handleDelete(inc.id)}
                          style={{
                            backgroundColor: 'transparent',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '16px',
                            transition: 'all 0.3s ease',
                            padding: '4px 8px',
                            borderRadius: '4px',
                          }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(239, 68, 68, 0.1)'
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'
                          }}
                        >
                          🗑️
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
  )
}
