import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyticsAPI } from '../api/analytics'
import { expensesAPI } from '../api/expenses'
import { incomeAPI } from '../api/income'
import { budgetsAPI } from '../api/budgets'
import { useAuthStore } from '../store/authStore'
import type { DashboardOverview, Expense, Income, BudgetStatus, AIInsight } from '../types'

export default function Dashboard() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [overview, setOverview] = useState<DashboardOverview | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [incomes, setIncomes] = useState<Income[]>([])
  const [budgets, setBudgets] = useState<BudgetStatus[]>([])
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [categoryData, setCategoryData] = useState<any>(null)

  const [showAddExpense, setShowAddExpense] = useState(false)
  const [expenseForm, setExpenseForm] = useState({ amount: '', category: 'food', description: '' })

  const [showAddIncome, setShowAddIncome] = useState(false)
  const [incomeForm, setIncomeForm] = useState({ amount: '', source: 'salary', notes: '' })

  const [activeTab, setActiveTab] = useState<'overview' | 'expenses' | 'income' | 'analytics'>('overview')

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    loadDashboardData()
  }, [isAuthenticated, navigate])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      const [overviewRes, expenseRes, incomeRes, budgetRes, insightRes, categoryRes] = await Promise.all([
        analyticsAPI.getOverview(),
        expensesAPI.getAll(),
        incomeAPI.getAll(),
        budgetsAPI.getAll(),
        analyticsAPI.getInsights(),
        analyticsAPI.getCategories(),
      ])

      setOverview(overviewRes.overview)
      setExpenses(expenseRes.expenses || [])
      setIncomes(incomeRes.incomes || [])
      setBudgets(budgetRes.status || [])
      setInsights(insightRes.insights || [])
      setCategoryData(categoryRes.categories)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await expensesAPI.create({
        amount: parseFloat(expenseForm.amount),
        category: expenseForm.category,
        description: expenseForm.description,
        date: new Date().toISOString(),
      })
      setExpenseForm({ amount: '', category: 'food', description: '' })
      setShowAddExpense(false)
      await loadDashboardData()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleAddIncome = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await incomeAPI.create({
        amount: parseFloat(incomeForm.amount),
        source: incomeForm.source,
        notes: incomeForm.notes,
        date: new Date().toISOString(),
      })
      setIncomeForm({ amount: '', source: 'salary', notes: '' })
      setShowAddIncome(false)
      await loadDashboardData()
    } catch (err: any) {
      setError(err.message)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">💫</div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-teal-100 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gradient">💰 Expense Tracker Pro</h1>
            <p className="text-xs text-gray-500 mt-1">{overview?.month}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigate('/settings')} className="btn btn-secondary btn-sm">
              ⚙️ Settings
            </button>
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
        </div>

        {/* Tab Navigation */}
        <div className="border-t border-teal-100 px-4 flex gap-4 overflow-x-auto">
          {['overview', 'expenses', 'income', 'analytics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`py-3 px-4 text-sm font-semibold transition ${
                activeTab === tab
                  ? 'text-teal-600 border-b-2 border-teal-600'
                  : 'text-gray-600 hover:text-teal-600'
              }`}
            >
              {tab === 'overview' && '📊 Overview'}
              {tab === 'expenses' && '💸 Expenses'}
              {tab === 'income' && '💵 Income'}
              {tab === 'analytics' && '📈 Analytics'}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {error && (
          <div className="animate-slideIn card bg-red-50 border-red-200 text-red-700">
            {error}
          </div>
        )}

        {/* Overview Tab */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-8 animate-fadeIn">
            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="card bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
                <div className="text-sm font-semibold text-teal-700 uppercase">Total Spent</div>
                <div className="text-3xl font-bold text-teal-900 mt-2">
                  ₹{overview.totalExpense.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </div>
                <div className="text-xs text-teal-600 mt-2">{expenses.length} transactions</div>
              </div>

              <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <div className="text-sm font-semibold text-green-700 uppercase">Income</div>
                <div className="text-3xl font-bold text-green-900 mt-2">
                  ₹{overview.totalIncome.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </div>
                <div className="text-xs text-green-600 mt-2">{incomes.length} sources</div>
              </div>

              <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <div className="text-sm font-semibold text-blue-700 uppercase">Savings</div>
                <div className={`text-3xl font-bold mt-2 ${overview.savings >= 0 ? 'text-blue-900' : 'text-red-900'}`}>
                  ₹{overview.savings.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </div>
                <div className="text-xs text-blue-600 mt-2">
                  {overview.totalIncome > 0 ? ((overview.savings / overview.totalIncome) * 100).toFixed(0) : 0}% saved
                </div>
              </div>

              <div className="card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <div className="text-sm font-semibold text-purple-700 uppercase">Avg/Day</div>
                <div className="text-3xl font-bold text-purple-900 mt-2">
                  ₹{(overview.totalExpense / new Date().getDate()).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </div>
                <div className="text-xs text-purple-600 mt-2">Daily spending</div>
              </div>
            </div>

            {/* AI Insights */}
            {insights.length > 0 && (
              <div className="animate-slideIn">
                <h2 className="text-2xl font-bold text-teal-900 mb-4">🤖 AI Insights</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insights.map((insight, idx) => (
                    <div
                      key={idx}
                      className={`card border-l-4 ${
                        insight.type === 'warning'
                          ? 'border-yellow-400 bg-yellow-50'
                          : insight.type === 'success'
                            ? 'border-green-400 bg-green-50'
                            : 'border-blue-400 bg-blue-50'
                      }`}
                    >
                      <div className="font-semibold text-gray-800">{insight.title}</div>
                      <p className="text-sm text-gray-600 mt-1">{insight.message}</p>
                      <p className="text-xs text-gray-500 mt-2 italic">💡 {insight.action}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Budget Status */}
            {budgets.length > 0 && (
              <div className="animate-slideIn">
                <h2 className="text-2xl font-bold text-teal-900 mb-4">📊 Budget Status</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {budgets.map((budget) => (
                    <div key={budget.category} className="card">
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-semibold text-gray-800 capitalize">{budget.category}</span>
                        <span
                          className={`badge ${
                            budget.isExceeded
                              ? 'bg-red-100 text-red-700'
                              : budget.alert
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {budget.percentage.toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            budget.isExceeded
                              ? 'bg-red-500'
                              : budget.alert
                                ? 'bg-yellow-500'
                                : 'bg-teal-500'
                          }`}
                          style={{ width: `${Math.min(100, budget.percentage)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-gray-600 mt-2">
                        <span>₹{budget.spent.toLocaleString('en-IN')}</span>
                        <span>₹{budget.limit.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Add Buttons */}
            <div className="flex gap-3 animate-slideIn">
              <button onClick={() => setShowAddExpense(!showAddExpense)} className="btn btn-primary flex-1">
                ➕ Add Expense
              </button>
              <button onClick={() => setShowAddIncome(!showAddIncome)} className="btn btn-primary flex-1">
                ➕ Add Income
              </button>
              <button onClick={() => navigate('/budgets')} className="btn btn-secondary flex-1">
                📋 Manage Budgets
              </button>
            </div>

            {/* Add Expense Form */}
            {showAddExpense && (
              <form onSubmit={handleAddExpense} className="card animate-scaleIn space-y-4">
                <h3 className="text-lg font-semibold text-teal-900">New Expense</h3>
                <input
                  type="number"
                  placeholder="Amount"
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                  className="input"
                  required
                />
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                  className="input"
                >
                  <option value="food">🍕 Food</option>
                  <option value="transport">🚗 Transport</option>
                  <option value="utilities">⚡ Utilities</option>
                  <option value="entertainment">🎬 Entertainment</option>
                  <option value="shopping">🛍️ Shopping</option>
                  <option value="other">📌 Other</option>
                </select>
                <input
                  type="text"
                  placeholder="Description"
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  className="input"
                />
                <div className="flex gap-2">
                  <button type="submit" className="btn btn-primary flex-1">
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddExpense(false)}
                    className="btn btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Add Income Form */}
            {showAddIncome && (
              <form onSubmit={handleAddIncome} className="card animate-scaleIn space-y-4">
                <h3 className="text-lg font-semibold text-teal-900">New Income</h3>
                <input
                  type="number"
                  placeholder="Amount"
                  value={incomeForm.amount}
                  onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
                  className="input"
                  required
                />
                <input
                  type="text"
                  placeholder="Source (e.g., Salary, Freelance)"
                  value={incomeForm.source}
                  onChange={(e) => setIncomeForm({ ...incomeForm, source: e.target.value })}
                  className="input"
                />
                <input
                  type="text"
                  placeholder="Notes"
                  value={incomeForm.notes}
                  onChange={(e) => setIncomeForm({ ...incomeForm, notes: e.target.value })}
                  className="input"
                />
                <div className="flex gap-2">
                  <button type="submit" className="btn btn-primary flex-1">
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddIncome(false)}
                    className="btn btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Expenses Tab */}
        {activeTab === 'expenses' && (
          <div className="animate-fadeIn">
            <h2 className="text-2xl font-bold text-teal-900 mb-6">Recent Expenses</h2>
            {expenses.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-500 text-lg">No expenses yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {expenses.slice().reverse().map((exp, idx) => (
                  <div key={idx} className="card flex justify-between items-center hover:shadow-lg transition">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{exp.description}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="badge badge-teal">{exp.category}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(exp.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <p className="text-lg font-bold text-teal-600">₹{(exp.amount || 0).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Income Tab */}
        {activeTab === 'income' && (
          <div className="animate-fadeIn">
            <h2 className="text-2xl font-bold text-teal-900 mb-6">Income Sources</h2>
            {incomes.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-500 text-lg">No income recorded</p>
              </div>
            ) : (
              <div className="space-y-3">
                {incomes.slice().reverse().map((inc, idx) => (
                  <div key={idx} className="card flex justify-between items-center hover:shadow-lg transition">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{inc.source}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="badge bg-green-100 text-green-700">{inc.source}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(inc.date).toLocaleDateString()}
                        </span>
                      </div>
                      {inc.notes && <p className="text-xs text-gray-600 mt-1">{inc.notes}</p>}
                    </div>
                    <p className="text-lg font-bold text-green-600">+₹{inc.amount.toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && categoryData && (
          <div className="animate-fadeIn space-y-6">
            <h2 className="text-2xl font-bold text-teal-900">Category Breakdown</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(categoryData).map(([cat, data]: [string, any]) => (
                <div key={cat} className="card">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-semibold text-gray-800 capitalize">{cat}</span>
                    <span className="badge badge-teal">{data.percentage?.toFixed(0) || 0}%</span>
                  </div>
                  <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-teal-400 to-teal-600 transition-all"
                      style={{ width: `${Math.min(100, data.percentage || 0)}%` }}
                    />
                  </div>
                  <div className="mt-3 text-sm">
                    <p className="text-gray-700">
                      Total: <span className="font-semibold">₹{data.total?.toLocaleString('en-IN')}</span>
                    </p>
                    <p className="text-gray-600">
                      Transactions: <span className="font-semibold">{data.count}</span>
                    </p>
                    <p className="text-gray-600">
                      Average: <span className="font-semibold">₹{data.average?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
