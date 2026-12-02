import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { budgetsAPI } from '../api/budgets'
import { analyticsAPI } from '../api/analytics'
import { useAuthStore } from '../store/authStore'
import type { Budget, BudgetStatus } from '../types'

export default function BudgetsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [budgetStatus, setBudgetStatus] = useState<BudgetStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'weekly' | 'monthly' | 'yearly'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'ok' | 'warning' | 'exceeded'>('all')
  const [form, setForm] = useState({ category: 'food', limit: '', period: 'monthly', alertThreshold: 80 })

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadBudgets()
  }, [isAuthenticated, navigate])

  const loadBudgets = async () => {
    try {
      const [budgetRes, statusRes] = await Promise.all([
        budgetsAPI.getAll(),
        analyticsAPI.getBudgetStatus(),
      ])
      setBudgets(budgetRes.budgets || [])
      setBudgetStatus(statusRes.status || [])
    } catch (err: any) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await budgetsAPI.create({
        category: form.category,
        limit: parseFloat(form.limit),
        period: form.period,
        alertThreshold: form.alertThreshold,
      })
      setForm({ category: 'food', limit: '', period: 'monthly', alertThreshold: 80 })
      setShowForm(false)
      await loadBudgets()
    } catch (err: any) {
      console.error(err)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Delete this budget?')) {
      try {
        await budgetsAPI.delete(id)
        await loadBudgets()
      } catch (err: any) {
        console.error(err)
      }
    }
  }

  const categoryIcons: Record<string, string> = {
    food: '🍕',
    transport: '🚗',
    utilities: '⚡',
    entertainment: '🎬',
    shopping: '🛍️',
  }

  const categoryColors: Record<string, { gradient: string; border: string; text: string; progress: string }> = {
    food: { gradient: 'from-red-900/40 to-red-800/10', border: 'border-red-500/30', text: 'text-red-300', progress: 'bg-red-500' },
    transport: { gradient: 'from-orange-900/40 to-orange-800/10', border: 'border-orange-500/30', text: 'text-orange-300', progress: 'bg-orange-500' },
    utilities: { gradient: 'from-yellow-900/40 to-yellow-800/10', border: 'border-yellow-500/30', text: 'text-yellow-300', progress: 'bg-yellow-500' },
    entertainment: { gradient: 'from-purple-900/40 to-purple-800/10', border: 'border-purple-500/30', text: 'text-purple-300', progress: 'bg-purple-500' },
    shopping: { gradient: 'from-pink-900/40 to-pink-800/10', border: 'border-pink-500/30', text: 'text-pink-300', progress: 'bg-pink-500' },
  }

  const getStatusInfo = (budget: BudgetStatus) => {
    if (budget.isExceeded) {
      return { label: 'EXCEEDED', color: 'text-red-300 bg-red-900/30', icon: '⚠️', status: 'exceeded' }
    }
    if (budget.alert) {
      return { label: 'WARNING', color: 'text-yellow-300 bg-yellow-900/30', icon: '🔔', status: 'warning' }
    }
    return { label: 'ON TRACK', color: 'text-green-300 bg-green-900/30', icon: '✅', status: 'ok' }
  }

  const filteredBudgets = budgetStatus.filter((budget) => {
    const matchesSearch = budget.category.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPeriod = filterPeriod === 'all' || budgets.find((b) => b.category === budget.category)?.period === filterPeriod
    const statusInfo = getStatusInfo(budget)
    const matchesStatus = filterStatus === 'all' || statusInfo.status === filterStatus
    return matchesSearch && matchesPeriod && matchesStatus
  })

  const totalBudget = budgetStatus.reduce((sum, b) => sum + b.limit, 0)
  const totalSpent = budgetStatus.reduce((sum, b) => sum + b.spent, 0)
  const overBudgetCount = budgetStatus.filter((b) => b.isExceeded).length
  const warningCount = budgetStatus.filter((b) => b.alert && !b.isExceeded).length

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {/* Header */}
        <header style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: 'white', margin: 0, marginBottom: '4px' }}>
              📊 Budget Management
            </h1>
            <p style={{ fontSize: '14px', color: '#9ca3af', margin: 0 }}>Set and track your spending limits</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '8px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '8px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.3s ease'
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
            ← Back to Dashboard
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px' }}>
        {/* Overview Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          {[
            { icon: '💰', label: 'Total Budget', value: totalBudget, gradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)' },
            { icon: '📉', label: 'Total Spent', value: totalSpent, gradient: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)' },
            { icon: '💎', label: 'Remaining', value: totalBudget - totalSpent, gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
            { icon: '⚠️', label: 'Over Budget', value: overBudgetCount, gradient: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)', isCount: true },
          ].map((card, i) => (
            <div
              key={i}
              style={{
                background: card.gradient,
                border: '2px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '16px',
                padding: '24px',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-8px)'
                (e.currentTarget.style as any).boxShadow = '0 24px 50px rgba(0, 0, 0, 0.4)'
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                (e.currentTarget.style as any).boxShadow = '0 12px 40px rgba(0, 0, 0, 0.3)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '28px' }}>{card.icon}</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(255, 255, 255, 0.8)', background: 'rgba(255, 255, 255, 0.2)', padding: '4px 8px', borderRadius: '6px' }}>
                  {i === 2 ? '↑ 15%' : i === 3 ? '📊' : '↑ 12%'}
                </span>
              </div>
              <p style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)', fontWeight: '600', margin: '0 0 8px 0' }}>{card.label}</p>
              <h3 style={{ fontSize: '28px', fontWeight: '900', color: 'white', margin: 0 }}>
                {card.isCount ? card.value : `₹${(card.value as number).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
              </h3>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <input
            type="text"
            placeholder="🔍 Search by category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '2px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '10px',
              color: 'white',
              fontSize: '14px',
              transition: 'all 0.3s ease'
            }}
            onFocus={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.6)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)'
            }}
          />
          <select
            value={filterPeriod}
            onChange={(e) => setFilterPeriod(e.target.value as any)}
            style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '2px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '10px',
              color: 'white',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onFocus={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.6)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)'
            }}
          >
            <option value="all" style={{ backgroundColor: '#0f172a' }}>All Periods</option>
            <option value="weekly" style={{ backgroundColor: '#0f172a' }}>Weekly</option>
            <option value="monthly" style={{ backgroundColor: '#0f172a' }}>Monthly</option>
            <option value="yearly" style={{ backgroundColor: '#0f172a' }}>Yearly</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '2px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '10px',
              color: 'white',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onFocus={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.6)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)'
            }}
          >
            <option value="all" style={{ backgroundColor: '#0f172a' }}>All Status</option>
            <option value="ok" style={{ backgroundColor: '#0f172a' }}>On Track</option>
            <option value="warning" style={{ backgroundColor: '#0f172a' }}>Warning</option>
            <option value="exceeded" style={{ backgroundColor: '#0f172a' }}>Exceeded</option>
          </select>
          <button
            onClick={() => setShowForm(!showForm)}
            style={{
              padding: '12px 20px',
              background: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
              border: 'none',
              borderRadius: '10px',
              color: 'white',
              fontWeight: '600',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              gridColumn: 'auto',
              boxShadow: '0 8px 20px rgba(168, 85, 247, 0.3)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = 'scale(1.05)'
              (e.currentTarget.style as any).boxShadow = '0 12px 30px rgba(168, 85, 247, 0.4)'
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = 'scale(1)'
              (e.currentTarget.style as any).boxShadow = '0 8px 20px rgba(168, 85, 247, 0.3)'
            }}
          >
            {showForm ? '✕ Cancel' : '➕ Add Budget'}
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(255, 255, 255, 0.02) 100%)',
              border: '2px solid rgba(168, 85, 247, 0.2)',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '32px',
              animation: 'slideIn 0.3s ease-out',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'white', margin: 0, marginBottom: '20px' }}>➕ Create New Budget</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  style={{
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '2px solid rgba(168, 85, 247, 0.3)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="food" style={{ backgroundColor: '#0f172a' }}>🍕 Food</option>
                  <option value="transport" style={{ backgroundColor: '#0f172a' }}>🚗 Transport</option>
                  <option value="utilities" style={{ backgroundColor: '#0f172a' }}>⚡ Utilities</option>
                  <option value="entertainment" style={{ backgroundColor: '#0f172a' }}>🎬 Entertainment</option>
                  <option value="shopping" style={{ backgroundColor: '#0f172a' }}>🛍️ Shopping</option>
                </select>
                <input
                  type="number"
                  placeholder="Budget Limit (₹)"
                  value={form.limit}
                  onChange={(e) => setForm({ ...form, limit: e.target.value })}
                  style={{
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '2px solid rgba(168, 85, 247, 0.3)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '14px',
                    transition: 'all 0.3s ease'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
                    e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.6)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                    e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.3)'
                  }}
                  required
                />
                <select
                  value={form.period}
                  onChange={(e) => setForm({ ...form, period: e.target.value })}
                  style={{
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '2px solid rgba(168, 85, 247, 0.3)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
                    e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.6)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                    e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.3)'
                  }}
                >
                  <option value="weekly" style={{ backgroundColor: '#0f172a' }}>Weekly</option>
                  <option value="monthly" style={{ backgroundColor: '#0f172a' }}>Monthly</option>
                  <option value="yearly" style={{ backgroundColor: '#0f172a' }}>Yearly</option>
                </select>
                <input
                  type="number"
                  placeholder="Alert Threshold (%)"
                  value={form.alertThreshold}
                  onChange={(e) => setForm({ ...form, alertThreshold: parseInt(e.target.value) })}
                  style={{
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '2px solid rgba(168, 85, 247, 0.3)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '14px',
                    transition: 'all 0.3s ease'
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
                    e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.6)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                    e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.3)'
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '12px 20px',
                    background: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 8px 20px rgba(168, 85, 247, 0.3)',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
                    (e.currentTarget.style as any).boxShadow = '0 12px 30px rgba(168, 85, 247, 0.4)'
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                    (e.currentTarget.style as any).boxShadow = '0 8px 20px rgba(168, 85, 247, 0.3)'
                  }}
                >
                  💾 Create Budget
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={{
                    flex: 1,
                    padding: '12px 20px',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '8px',
                    color: 'white',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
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

        {/* Budgets Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#9ca3af' }}>
            <div style={{ display: 'inline-block', width: '32px', height: '32px', borderRadius: '50%', border: '2px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
            <p style={{ marginTop: '16px' }}>Loading your budgets...</p>
          </div>
        ) : filteredBudgets.length === 0 ? (
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, transparent 100%)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '16px',
              padding: '48px 32px',
              textAlign: 'center'
            }}
          >
            <p style={{ fontSize: '18px', color: '#9ca3af', margin: 0 }}>
              {budgetStatus.length === 0 ? '📭 No budgets created yet' : '🔍 No budgets match your filters'}
            </p>
            {budgetStatus.length === 0 && (
              <button
                onClick={() => setShowForm(true)}
                style={{
                  marginTop: '16px',
                  padding: '10px 20px',
                  backgroundColor: '#8b5cf6',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Create Your First Budget
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
            {filteredBudgets.map((status) => {
              const colors = categoryColors[status.category] || categoryColors.food
              const statusInfo = getStatusInfo(status)
              const spentPercentage = Math.min(100, (status.spent / status.limit) * 100)
              const remaining = status.limit - status.spent

              return (
                <div
                  key={status.category}
                  style={{
                    background: `linear-gradient(135deg, ${colors.gradient})`,
                    border: `1px solid ${colors.border}`,
                    borderRadius: '16px',
                    padding: '20px',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.3s ease',
                    animation: 'slideIn 0.4s ease-out',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = colors.border.replace('0.3', '0.5')
                    e.currentTarget.style.transform = 'translateY(-8px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = colors.border
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  {/* Category Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>{categoryIcons[status.category] || '📌'}</span>
                      <div>
                        <p style={{ fontSize: '14px', color: '#d1d5db', margin: 0, textTransform: 'capitalize' }}>{status.category}</p>
                        <p style={{ fontSize: '12px', color: '#9ca3af', margin: '4px 0 0 0' }}>
                          {budgets.find((b) => b.category === status.category)?.period || 'Monthly'}
                        </p>
                      </div>
                    </div>
                    <span style={{ padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', color: statusInfo.color.split(' ')[0], backgroundColor: statusInfo.color.split(' ')[1] }}>
                      {statusInfo.icon} {statusInfo.label}
                    </span>
                  </div>

                  {/* Alert Banner */}
                  {(status.isExceeded || status.alert) && (
                    <div style={{
                      padding: '12px',
                      marginBottom: '16px',
                      borderRadius: '8px',
                      backgroundColor: status.isExceeded ? 'rgba(239, 68, 68, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                      border: `1px solid ${status.isExceeded ? 'rgba(239, 68, 68, 0.3)' : 'rgba(234, 179, 8, 0.3)'}`,
                      fontSize: '12px',
                      color: status.isExceeded ? '#fca5a5' : '#fde047'
                    }}>
                      {status.isExceeded
                        ? `⚠️ Over budget by ₹${(Math.abs(status.remaining) as number).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
                        : `🔔 At ${status.percentage.toFixed(0)}% of your budget`
                      }
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Budget Used</span>
                      <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'white' }}>{spentPercentage.toFixed(0)}%</span>
                    </div>
                    <div style={{ height: '6px', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          backgroundColor: status.isExceeded ? '#ef4444' : status.alert ? '#eab308' : colors.progress,
                          borderRadius: '3px',
                          width: `${spentPercentage}%`,
                          transition: 'width 0.3s ease',
                          boxShadow: status.isExceeded ? '0 0 10px rgba(239, 68, 68, 0.5)' : status.alert ? '0 0 10px rgba(234, 179, 8, 0.5)' : `0 0 10px ${colors.progress}50`
                        }}
                      />
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                    <div style={{ padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                      <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 4px 0', fontWeight: '600' }}>Budget Limit</p>
                      <p style={{ fontSize: '16px', fontWeight: 'bold', color: 'white', margin: 0 }}>
                        ₹{(status.limit as number).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </p>
                    </div>
                    <div style={{ padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                      <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 4px 0', fontWeight: '600' }}>Total Spent</p>
                      <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#fca5a5', margin: 0 }}>
                        ₹{(status.spent as number).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </p>
                    </div>
                  </div>

                  {/* Remaining Info */}
                  <div style={{ padding: '12px', backgroundColor: remaining >= 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)', borderRadius: '8px', border: remaining >= 0 ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)', marginBottom: '16px' }}>
                    <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 4px 0', fontWeight: '600' }}>Remaining Balance</p>
                    <p style={{ fontSize: '18px', fontWeight: 'bold', color: remaining >= 0 ? '#86efac' : '#fca5a5', margin: 0 }}>
                      ₹{(remaining as number).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </p>
                  </div>

                  {/* Budget vs Actual Comparison */}
                  <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                    <p style={{ fontSize: '12px', color: '#d1d5db', fontWeight: '600', margin: '0 0 8px 0' }}>Budget vs Actual</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <p style={{ fontSize: '10px', color: '#9ca3af', margin: 0 }}>Budget</p>
                        <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#d1d5db', margin: '4px 0 0 0' }}>{((status.limit / (status.limit + status.limit * 0.2)) * 100).toFixed(0)}%</p>
                      </div>
                      <div>
                        <p style={{ fontSize: '10px', color: '#9ca3af', margin: 0 }}>Actual</p>
                        <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#fca5a5', margin: '4px 0 0 0' }}>{spentPercentage.toFixed(0)}%</p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleDelete(status.category)}
                      style={{
                        flex: 1,
                        padding: '10px 12px',
                        backgroundColor: 'rgba(239, 68, 68, 0.2)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: '6px',
                        color: '#fca5a5',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.3)'
                        e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                        e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)'
                      }}
                    >
                      🗑️ Delete
                    </button>
                    <button
                      style={{
                        flex: 1,
                        padding: '10px 12px',
                        backgroundColor: 'rgba(139, 92, 246, 0.2)',
                        border: '1px solid rgba(139, 92, 246, 0.3)',
                        borderRadius: '6px',
                        color: '#c4b5fd',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.3)'
                        e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.5)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.2)'
                        e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)'
                      }}
                    >
                      ✏️ Edit
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Alerts Section */}
        {(overBudgetCount > 0 || warningCount > 0) && (
          <div style={{ marginTop: '32px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: 'white', margin: 0, marginBottom: '16px' }}>🔔 Alerts & Notifications</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
              {overBudgetCount > 0 && (
                <div style={{ background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.05) 100%)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', padding: '16px' }}>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: '#fca5a5', margin: 0 }}>⚠️ {overBudgetCount} Budget{overBudgetCount > 1 ? 's' : ''} Exceeded</p>
                  <p style={{ fontSize: '12px', color: '#f87171', marginTop: '4px', margin: 0 }}>You have exceeded your budget limit for {overBudgetCount} categor{overBudgetCount > 1 ? 'ies' : 'y'}. Review and adjust your spending.</p>
                </div>
              )}
              {warningCount > 0 && (
                <div style={{ background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.15) 0%, rgba(202, 138, 4, 0.05) 100%)', border: '1px solid rgba(234, 179, 8, 0.3)', borderRadius: '12px', padding: '16px' }}>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: '#fde047', margin: 0 }}>🔔 {warningCount} Budget{warningCount > 1 ? 's' : ''} at Warning Level</p>
                  <p style={{ fontSize: '12px', color: '#facc15', marginTop: '4px', margin: 0 }}>You're approaching your budget limit for {warningCount} categor{warningCount > 1 ? 'ies' : 'y'}. Consider reducing expenses.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

        <style>{`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    </div>
  )
}
