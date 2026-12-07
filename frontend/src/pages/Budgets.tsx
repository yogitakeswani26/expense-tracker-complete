import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { budgetsAPI } from '../api/budgets'
import { analyticsAPI } from '../api/analytics'
import { useAuthStore } from '../store/authStore'
import { EXPENSE_CATEGORIES, getCategoryConfig } from '../config/categories'
import type { BudgetStatus } from '../types'
import { normalizeBudgetStatuses } from '../utils/budgetStatus'

export default function BudgetsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [budgetStatus, setBudgetStatus] = useState<BudgetStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [formError, setFormError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deletingBudgetId, setDeletingBudgetId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'weekly' | 'monthly' | 'yearly'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'ok' | 'warning' | 'exceeded'>('all')
  const [form, setForm] = useState({ category: 'food', limit: '', period: 'monthly', alertThreshold: '80' })

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadBudgets()
  }, [isAuthenticated, navigate])

  const loadBudgets = async () => {
    try {
      setLoadError('')
      const statusRes = await analyticsAPI.getBudgetStatus()
      if (!Array.isArray(statusRes.status)) throw new Error('Invalid budget status response')
      const statuses = statusRes.status
      const needsMetadata = statuses.some((status: Partial<BudgetStatus>) =>
        !status.budgetId ||
        !['weekly', 'monthly', 'yearly'].includes(status.period || '') ||
        status.alertThreshold == null,
      )
      const budgetRes = needsMetadata ? await budgetsAPI.getAll() : null
      if (needsMetadata && !Array.isArray(budgetRes?.budgets)) {
        throw new Error('Invalid budget list response')
      }
      const budgetMetadata = Array.isArray(budgetRes?.budgets) ? budgetRes.budgets : []
      const normalizedStatuses = normalizeBudgetStatuses(statuses, budgetMetadata)
      setBudgetStatus(normalizedStatuses)
      setActionError(normalizedStatuses.some((status) => !status.budgetId)
        ? 'Some budgets are missing their server IDs. Editing and deletion are unavailable until the backend is updated.'
        : '')
    } catch (error) {
      console.error('Failed to load budgets:', error)
      setLoadError('Budgets could not be loaded. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingBudgetId(null)
    setForm({ category: 'food', limit: '', period: 'monthly', alertThreshold: '80' })
    setFormError('')
  }

  const startEditing = (budget: BudgetStatus) => {
    setForm({
      category: budget.category,
      limit: String(budget.limit),
      period: budget.period,
      alertThreshold: String(budget.alertThreshold),
    })
    setEditingBudgetId(budget.budgetId)
    setFormError('')
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    const limit = Number(form.limit)
    const alertThreshold = Number(form.alertThreshold)
    if (!Number.isFinite(limit) || limit <= 0) {
      setFormError('Enter a budget limit greater than zero.')
      return
    }
    if (!Number.isFinite(alertThreshold) || alertThreshold < 0 || alertThreshold > 100) {
      setFormError('Alert threshold must be between 0 and 100%.')
      return
    }

    setSaving(true)
    try {
      if (editingBudgetId) {
        await budgetsAPI.update(editingBudgetId, { limit, period: form.period, alertThreshold })
      } else {
        await budgetsAPI.create({ category: form.category, limit, period: form.period, alertThreshold })
      }
      setActionError('')
      closeForm()
      await loadBudgets()
    } catch (error) {
      console.error('Failed to save budget:', error)
      setFormError('Budget could not be saved. Check your connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (budgetId: string) => {
    if (confirm('Delete this budget?')) {
      setDeletingBudgetId(budgetId)
      try {
        await budgetsAPI.delete(budgetId)
        setActionError('')
        await loadBudgets()
      } catch (error) {
        console.error('Failed to delete budget:', error)
        setActionError('Budget could not be deleted. Try again.')
      } finally {
        setDeletingBudgetId(null)
      }
    }
  }

  const getStatusInfo = (budget: BudgetStatus) => {
    if (budget.isExceeded) {
      return { label: 'EXCEEDED', color: '#fca5a5', backgroundColor: 'rgba(127, 29, 29, 0.35)', icon: '⚠️', status: 'exceeded' }
    }
    if (budget.alert) {
      return { label: 'WARNING', color: '#fde047', backgroundColor: 'rgba(113, 63, 18, 0.35)', icon: '🔔', status: 'warning' }
    }
    return { label: 'ON TRACK', color: '#86efac', backgroundColor: 'rgba(20, 83, 45, 0.35)', icon: '✅', status: 'ok' }
  }

  const filteredBudgets = budgetStatus.filter((budget) => {
    const query = searchQuery.trim().toLowerCase()
    const categoryLabel = getCategoryConfig(budget.category)?.label || budget.category
    const matchesSearch = !query || `${budget.category} ${categoryLabel}`.toLowerCase().includes(query)
    const matchesPeriod = filterPeriod === 'all' || budget.period === filterPeriod
    const statusInfo = getStatusInfo(budget)
    const matchesStatus = filterStatus === 'all' || statusInfo.status === filterStatus
    return matchesSearch && matchesPeriod && matchesStatus
  })

  const totalBudget = filteredBudgets.reduce((sum, budget) => sum + budget.limit, 0)
  const totalSpent = filteredBudgets.reduce((sum, budget) => sum + budget.spent, 0)
  const remainingBudget = totalBudget - totalSpent
  const overBudgetCount = filteredBudgets.filter((budget) => budget.isExceeded).length
  const warningCount = filteredBudgets.filter((budget) => budget.alert && !budget.isExceeded).length

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {/* Header */}
        <header style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 'bold', color: 'white', margin: 0, marginBottom: '4px' }}>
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
              whiteSpace: 'nowrap',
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
        {loadError && (
          <div role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '20px', padding: '14px 16px', borderRadius: '10px', color: '#fecaca', background: 'rgba(127, 29, 29, 0.3)', border: '1px solid rgba(248, 113, 113, 0.35)' }}>
            <span>{loadError}</span>
            <button onClick={() => { setLoading(true); void loadBudgets() }} style={{ border: 0, borderRadius: '7px', padding: '8px 12px', color: 'white', background: '#7c3aed', cursor: 'pointer' }}>
              Retry
            </button>
          </div>
        )}
        {actionError && <p role="alert" style={{ margin: '0 0 20px', color: '#fca5a5' }}>{actionError}</p>}
        {/* Overview Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          {[
            { icon: '💰', label: 'Total Budget', value: totalBudget, note: `${filteredBudgets.length} matching budgets`, gradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)' },
            { icon: '📉', label: 'Total Spent', value: totalSpent, note: 'Across matching budgets', gradient: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)' },
            { icon: '💎', label: 'Remaining', value: remainingBudget, note: 'Budget minus spent', gradient: remainingBudget >= 0 ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)' },
            { icon: '⚠️', label: 'Over Budget', value: overBudgetCount, note: `${warningCount} approaching limit`, gradient: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)', isCount: true },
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
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)'
                e.currentTarget.style.boxShadow = '0 24px 50px rgba(0, 0, 0, 0.4)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.3)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '28px' }}>{card.icon}</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(255, 255, 255, 0.8)', background: 'rgba(255, 255, 255, 0.2)', padding: '4px 8px', borderRadius: '6px' }}>
                  {card.note}
                </span>
              </div>
              <p style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)', fontWeight: '600', margin: '0 0 8px 0' }}>{card.label}</p>
              <h3 style={{ fontSize: '28px', fontWeight: '900', color: 'white', margin: 0 }}>
                {card.isCount ? card.value : `₹${card.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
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
            onChange={(e) => {
              const value = e.currentTarget.value
              if (value === 'all' || value === 'weekly' || value === 'monthly' || value === 'yearly') setFilterPeriod(value)
            }}
            aria-label="Filter by period"
            style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '2px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '10px',
              color: 'white',
              fontSize: '14px',
              cursor: 'pointer',
              colorScheme: 'dark',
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
            onChange={(e) => {
              const value = e.currentTarget.value
              if (value === 'all' || value === 'ok' || value === 'warning' || value === 'exceeded') setFilterStatus(value)
            }}
            aria-label="Filter by budget status"
            style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '2px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '10px',
              color: 'white',
              fontSize: '14px',
              cursor: 'pointer',
              colorScheme: 'dark',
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
            onClick={() => showForm ? closeForm() : setShowForm(true)}
            aria-expanded={showForm}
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
              e.currentTarget.style.transform = 'scale(1.05)'
              e.currentTarget.style.boxShadow = '0 12px 30px rgba(168, 85, 247, 0.4)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)'
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(168, 85, 247, 0.3)'
            }}
          >
            {showForm ? '✕ Close Form' : '➕ Add Budget'}
          </button>
        </div>

        {/* Budget Form */}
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
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'white', margin: 0, marginBottom: '20px' }}>
              {editingBudgetId ? '✏️ Edit Budget' : '➕ Create New Budget'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '7px', color: '#cbd5e1', fontSize: '12px', fontWeight: 600 }}>
                  Category
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    disabled={Boolean(editingBudgetId)}
                    style={{ padding: '12px 16px', backgroundColor: 'rgba(255, 255, 255, 0.08)', border: '2px solid rgba(168, 85, 247, 0.3)', borderRadius: '8px', color: 'white', fontSize: '14px', cursor: editingBudgetId ? 'not-allowed' : 'pointer', colorScheme: 'dark', opacity: editingBudgetId ? 0.65 : 1 }}
                  >
                    {!Object.keys(EXPENSE_CATEGORIES).includes(form.category) && (
                      <option value={form.category} style={{ backgroundColor: '#0f172a' }}>{form.category}</option>
                    )}
                    {Object.entries(EXPENSE_CATEGORIES).map(([id, category]) => (
                      <option key={id} value={id} style={{ backgroundColor: '#0f172a' }}>{category.icon} {category.label}</option>
                    ))}
                  </select>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '7px', color: '#cbd5e1', fontSize: '12px', fontWeight: 600 }}>
                  Budget limit (₹)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="e.g. 10000"
                    value={form.limit}
                    onChange={(e) => setForm({ ...form, limit: e.target.value })}
                    style={{ padding: '12px 16px', backgroundColor: 'rgba(255, 255, 255, 0.08)', border: '2px solid rgba(168, 85, 247, 0.3)', borderRadius: '8px', color: 'white', fontSize: '14px' }}
                    required
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '7px', color: '#cbd5e1', fontSize: '12px', fontWeight: 600 }}>
                  Budget period
                  <select
                    value={form.period}
                    onChange={(e) => {
                      const value = e.currentTarget.value
                      if (value === 'weekly' || value === 'monthly' || value === 'yearly') setForm({ ...form, period: value })
                    }}
                    style={{ padding: '12px 16px', backgroundColor: 'rgba(255, 255, 255, 0.08)', border: '2px solid rgba(168, 85, 247, 0.3)', borderRadius: '8px', color: 'white', fontSize: '14px', cursor: 'pointer', colorScheme: 'dark' }}
                  >
                    <option value="weekly" style={{ backgroundColor: '#0f172a' }}>Weekly</option>
                    <option value="monthly" style={{ backgroundColor: '#0f172a' }}>Monthly</option>
                    <option value="yearly" style={{ backgroundColor: '#0f172a' }}>Yearly</option>
                  </select>
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '7px', color: '#cbd5e1', fontSize: '12px', fontWeight: 600 }}>
                  Alert me at (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    placeholder="80"
                    value={form.alertThreshold}
                    onChange={(e) => setForm({ ...form, alertThreshold: e.target.value })}
                    style={{ padding: '12px 16px', backgroundColor: 'rgba(255, 255, 255, 0.08)', border: '2px solid rgba(168, 85, 247, 0.3)', borderRadius: '8px', color: 'white', fontSize: '14px' }}
                    required
                  />
                </label>
              </div>
              {formError && <p role="alert" style={{ margin: '0 0 16px', color: '#fca5a5', fontSize: '13px' }}>{formError}</p>}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    flex: 1,
                    padding: '12px 20px',
                    background: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: saving ? 'wait' : 'pointer',
                    opacity: saving ? 0.7 : 1,
                    transition: 'all 0.3s ease',
                    boxShadow: '0 8px 20px rgba(168, 85, 247, 0.3)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 12px 30px rgba(168, 85, 247, 0.4)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(168, 85, 247, 0.3)'
                  }}
                >
                  {saving ? 'Saving…' : editingBudgetId ? 'Save Changes' : '💾 Create Budget'}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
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
                  Cancel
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
        ) : loadError && budgetStatus.length === 0 ? (
          <div style={{ padding: '48px 32px', borderRadius: '16px', textAlign: 'center', color: '#cbd5e1', background: 'rgba(255,255,255,0.04)' }}>
            Budget data is unavailable until the request succeeds.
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
            {budgetStatus.length > 0 && (
              <button
                onClick={() => { setSearchQuery(''); setFilterPeriod('all'); setFilterStatus('all') }}
                style={{ marginTop: '16px', padding: '10px 20px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', color: 'white', background: 'rgba(255,255,255,0.08)', cursor: 'pointer' }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 350px), 1fr))', gap: '24px' }}>
            {filteredBudgets.map((status) => {
              const categoryConfig = getCategoryConfig(status.category)
              const categoryColor = categoryConfig?.solidColor || '#8b5cf6'
              const categoryBackground = categoryConfig?.solidGradient || 'linear-gradient(135deg, #581c87 0%, #312e81 100%)'
              const statusInfo = getStatusInfo(status)
              const actualPercentage = Math.max(0, Number(status.percentage) || 0)
              const spentPercentage = Math.min(100, actualPercentage)
              const remaining = status.limit - status.spent

              return (
                <div
                  key={status.budgetId || `${status.category}-${status.period}-${status.limit}`}
                  style={{
                    background: categoryBackground,
                    border: `1px solid ${categoryColor}66`,
                    borderRadius: '16px',
                    padding: '20px',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.3s ease',
                    animation: 'slideIn 0.4s ease-out',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = `${categoryColor}99`
                    e.currentTarget.style.transform = 'translateY(-8px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = `${categoryColor}66`
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  {/* Category Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>{categoryConfig?.icon || '📌'}</span>
                      <div>
                        <p style={{ fontSize: '14px', color: '#d1d5db', margin: 0 }}>{categoryConfig?.label || status.category}</p>
                        <p style={{ fontSize: '12px', color: '#9ca3af', margin: '4px 0 0 0' }}>
                          {status.period.charAt(0).toUpperCase() + status.period.slice(1)}
                        </p>
                      </div>
                    </div>
                    <span style={{ padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', color: statusInfo.color, backgroundColor: statusInfo.backgroundColor }}>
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
                        ? `⚠️ Over budget by ₹${Math.abs(status.remaining).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
                        : `🔔 At ${status.percentage.toFixed(0)}% used · alert at ${status.alertThreshold}%`
                      }
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>Budget Used</span>
                      <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'white' }}>{actualPercentage.toFixed(0)}%</span>
                    </div>
                    <div style={{ height: '6px', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          backgroundColor: status.isExceeded ? '#ef4444' : status.alert ? '#eab308' : categoryColor,
                          borderRadius: '3px',
                          width: `${spentPercentage}%`,
                          transition: 'width 0.3s ease',
                          boxShadow: status.isExceeded ? '0 0 10px rgba(239, 68, 68, 0.5)' : status.alert ? '0 0 10px rgba(234, 179, 8, 0.5)' : `0 0 10px ${categoryColor}80`
                        }}
                      />
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                    <div style={{ padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                      <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 4px 0', fontWeight: '600' }}>Budget Limit</p>
                      <p style={{ fontSize: '16px', fontWeight: 'bold', color: 'white', margin: 0 }}>
                        ₹{status.limit.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </p>
                    </div>
                    <div style={{ padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                      <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 4px 0', fontWeight: '600' }}>Total Spent</p>
                      <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#fca5a5', margin: 0 }}>
                        ₹{status.spent.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </p>
                    </div>
                  </div>

                  {/* Remaining Info */}
                  <div style={{ padding: '12px', backgroundColor: remaining >= 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)', borderRadius: '8px', border: remaining >= 0 ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)', marginBottom: '16px' }}>
                    <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 4px 0', fontWeight: '600' }}>Remaining Balance</p>
                    <p style={{ fontSize: '18px', fontWeight: 'bold', color: remaining >= 0 ? '#86efac' : '#fca5a5', margin: 0 }}>
                      ₹{remaining.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </p>
                  </div>

                  {/* Alert threshold */}
                  <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                    <p style={{ fontSize: '12px', color: '#d1d5db', fontWeight: '600', margin: '0 0 8px 0' }}>Alert Threshold</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <p style={{ fontSize: '10px', color: '#9ca3af', margin: 0 }}>Alert at</p>
                        <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#d1d5db', margin: '4px 0 0 0' }}>{status.alertThreshold}%</p>
                      </div>
                      <div>
                        <p style={{ fontSize: '10px', color: '#9ca3af', margin: 0 }}>Current usage</p>
                        <p style={{ fontSize: '14px', fontWeight: 'bold', color: status.alert ? '#fde047' : '#d1d5db', margin: '4px 0 0 0' }}>{status.percentage.toFixed(0)}%</p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleDelete(status.budgetId)}
                      disabled={!status.budgetId || deletingBudgetId === status.budgetId}
                      style={{
                        flex: 1,
                        padding: '10px 12px',
                        backgroundColor: 'rgba(239, 68, 68, 0.2)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: '6px',
                        color: '#fca5a5',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: !status.budgetId ? 'not-allowed' : deletingBudgetId === status.budgetId ? 'wait' : 'pointer',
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
                      {deletingBudgetId === status.budgetId ? 'Deleting…' : '🗑️ Delete'}
                    </button>
                    <button
                      onClick={() => startEditing(status)}
                      disabled={!status.budgetId}
                      style={{
                        flex: 1,
                        padding: '10px 12px',
                        backgroundColor: 'rgba(139, 92, 246, 0.2)',
                        border: '1px solid rgba(139, 92, 246, 0.3)',
                        borderRadius: '6px',
                        color: '#c4b5fd',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: status.budgetId ? 'pointer' : 'not-allowed',
                        opacity: status.budgetId ? 1 : 0.6,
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
