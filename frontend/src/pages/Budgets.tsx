import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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

  const getStatusBadge = (budget: BudgetStatus) => {
    if (budget.isExceeded) return { bg: 'bg-red-100', text: 'text-red-700', label: 'EXCEEDED' }
    if (budget.alert) return { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'WARNING' }
    return { bg: 'bg-green-100', text: 'text-green-700', label: 'OK' }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-teal-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gradient">📊 Budget Management</h1>
            <p className="text-xs text-gray-500 mt-1">Set and track spending limits</p>
          </div>
          <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
            ← Back
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Create Button */}
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          ➕ Create Budget
        </button>

        {/* Create Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="card animate-scaleIn space-y-4">
            <h2 className="text-xl font-bold text-teal-900">New Budget</h2>
            <div className="grid grid-cols-2 gap-4">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input"
              >
                <option value="food">🍕 Food</option>
                <option value="transport">🚗 Transport</option>
                <option value="utilities">⚡ Utilities</option>
                <option value="entertainment">🎬 Entertainment</option>
                <option value="shopping">🛍️ Shopping</option>
              </select>
              <input
                type="number"
                placeholder="Limit (₹)"
                value={form.limit}
                onChange={(e) => setForm({ ...form, limit: e.target.value })}
                className="input"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <select
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="input"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
              <input
                type="number"
                placeholder="Alert at %"
                value={form.alertThreshold}
                onChange={(e) => setForm({ ...form, alertThreshold: parseInt(e.target.value) })}
                className="input"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary flex-1">
                Create
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Budget Status List */}
        <div>
          <h2 className="text-2xl font-bold text-teal-900 mb-4">Budget Status</h2>
          {loading ? (
            <div className="text-center py-12 text-gray-500">Loading...</div>
          ) : budgetStatus.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-500 text-lg">No budgets set yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {budgetStatus.map((status) => {
                const badge = getStatusBadge(status)
                return (
                  <div key={status.category} className="card animate-slideIn">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-semibold text-gray-800 capitalize text-lg">{status.category}</span>
                      <span className={`badge ${badge.bg} ${badge.text}`}>{badge.label}</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden mb-3">
                      <div
                        className={`h-full transition-all ${
                          status.isExceeded ? 'bg-red-500' : status.alert ? 'bg-yellow-500' : 'bg-teal-500'
                        }`}
                        style={{ width: `${Math.min(100, status.percentage)}%` }}
                      />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <p className="text-gray-600">Spent</p>
                        <p className="font-semibold text-gray-900">
                          ₹{status.spent.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Limit</p>
                        <p className="font-semibold text-gray-900">
                          ₹{status.limit.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Remaining</p>
                        <p className="font-semibold text-gray-900">
                          ₹{status.remaining.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </p>
                      </div>
                    </div>

                    {/* Percentage */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm font-semibold text-gray-700">
                        {status.percentage.toFixed(0)}% of budget used
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
