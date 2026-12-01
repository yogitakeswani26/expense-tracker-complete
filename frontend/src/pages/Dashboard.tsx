import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { expensesAPI } from '../api/expenses'
import { useExpenseStore } from '../store/expenseStore'
import { useAuthStore } from '../store/authStore'
import type { Expense } from '../types'

export default function Dashboard() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { expenses, setExpenses } = useExpenseStore()
  const [showForm, setShowForm] = useState(false)
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('food')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    loadExpenses()
  }, [isAuthenticated, navigate])

  const loadExpenses = async () => {
    setLoading(true)
    try {
      const data = await expensesAPI.getAll()
      setExpenses(Array.isArray(data) ? data : [])
    } catch (err: any) {
      setError(err.response?.data?.error || err.message)
      setExpenses([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (!amount || parseFloat(amount) <= 0) {
        setError('Please enter a valid amount')
        setLoading(false)
        return
      }

      const newExpense = await expensesAPI.create({
        amount: parseFloat(amount),
        category,
        description,
        date: new Date().toISOString(),
      })

      if (newExpense.success && newExpense.expense) {
        useExpenseStore.getState().addExpense(newExpense.expense)
        setAmount('')
        setDescription('')
        setError('')
        setShowForm(false)
        await loadExpenses()
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create expense')
    } finally {
      setLoading(false)
    }
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0)
  const categoryBreakdown = expenses.reduce(
    (acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + (e.amount || 0)
      return acc
    },
    {} as Record<string, number>
  )

  const categoryColors = {
    food: '#0d9488',
    transport: '#0891b2',
    utilities: '#7c3aed',
    entertainment: '#db2777',
    shopping: '#ea580c',
    other: '#6366f1',
  }

  const categories = Object.keys(categoryBreakdown).sort(
    (a, b) => categoryBreakdown[b] - categoryBreakdown[a]
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-teal-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-5 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gradient">💰 Expense Tracker</h1>
            <p className="text-sm text-gray-500 mt-1">Track & optimize spending</p>
          </div>
          <button
            onClick={() => {
              useAuthStore.getState().logout()
              navigate('/login')
            }}
            className="btn btn-secondary btn-sm"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Error Banner */}
        {error && (
          <div className="animate-slideIn card bg-red-50 border-red-200 text-red-700">
            {error}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
          <div className="card bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-teal-700 uppercase tracking-wide">
                Total Spent
              </span>
              <span className="text-2xl">📊</span>
            </div>
            <p className="text-4xl font-bold text-teal-900">
              ₹{totalExpenses.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-teal-600 mt-2">{expenses.length} transactions</p>
          </div>

          <div className="card bg-gradient-to-br from-cyan-50 to-cyan-100 border-cyan-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-cyan-700 uppercase tracking-wide">
                Categories
              </span>
              <span className="text-2xl">📂</span>
            </div>
            <p className="text-4xl font-bold text-cyan-900">{categories.length}</p>
            <p className="text-xs text-cyan-600 mt-2">Expense groups</p>
          </div>

          <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-blue-700 uppercase tracking-wide">
                Average
              </span>
              <span className="text-2xl">📈</span>
            </div>
            <p className="text-4xl font-bold text-blue-900">
              ₹{expenses.length > 0 ? (totalExpenses / expenses.length).toFixed(0) : 0}
            </p>
            <p className="text-xs text-blue-600 mt-2">Per transaction</p>
          </div>
        </div>

        {/* Add Expense Button */}
        <div className="flex gap-3 animate-slideIn">
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            + Add Expense
          </button>
          <button className="btn btn-secondary" title="Coming soon">
            🧮 Settlement
          </button>
        </div>

        {/* Add Expense Form */}
        {showForm && (
          <div className="card animate-scaleIn">
            <h2 className="text-xl font-bold text-teal-900 mb-6">New Expense</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="input"
                    placeholder="0.00"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="input"
                  >
                    <option value="food">🍕 Food</option>
                    <option value="transport">🚗 Transport</option>
                    <option value="utilities">⚡ Utilities</option>
                    <option value="entertainment">🎬 Entertainment</option>
                    <option value="shopping">🛍️ Shopping</option>
                    <option value="other">📌 Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input"
                  placeholder="What did you spend on?"
                />
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="btn btn-primary">
                  {loading ? 'Adding...' : 'Add Expense'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Category Breakdown */}
        {categories.length > 0 && (
          <div className="animate-slideIn">
            <h2 className="text-2xl font-bold text-teal-900 mb-6">📊 Breakdown by Category</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {categories.map((cat) => {
                const amount = categoryBreakdown[cat]
                const percentage = (amount / totalExpenses) * 100
                return (
                  <div key={cat} className="card">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-gray-800 capitalize">{cat}</span>
                      <span className="badge badge-teal">
                        {percentage.toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: categoryColors[cat as keyof typeof categoryColors],
                        }}
                      />
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      ₹{amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Recent Expenses */}
        <div className="animate-slideIn">
          <h2 className="text-2xl font-bold text-teal-900 mb-6">📝 Recent Expenses</h2>
          {loading && expenses.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Loading expenses...</p>
            </div>
          ) : expenses.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-500 text-lg">No expenses yet</p>
              <p className="text-sm text-gray-400 mt-2">Add your first expense to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto">
              {expenses.slice().reverse().map((expense) => (
                <div key={expense._id || expense.id} className="card hover:shadow-lg transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{expense.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="badge badge-teal">{expense.category}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(expense.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <p className="text-lg font-bold text-teal-600">
                      ₹{expense.amount?.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
