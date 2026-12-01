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

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    loadExpenses()
  }, [isAuthenticated, navigate])

  const handleError = (err: any) => {
    const errorMessage = err.response?.data?.error || err.message || 'An error occurred'
    console.error('Error:', errorMessage)
    alert(errorMessage)
  }

  const loadExpenses = async () => {
    setLoading(true)
    try {
      const data = await expensesAPI.getAll()
      setExpenses(Array.isArray(data) ? data : [])
    } catch (err: any) {
      handleError(err)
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
        // Reload expenses to stay in sync
        await loadExpenses()
      } else {
        setError(newExpense.error || 'Failed to create expense')
      }
    } catch (err: any) {
      handleError(err)
      setError(err.response?.data?.error || 'Failed to create expense')
    } finally {
      setLoading(false)
    }
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0)
  const categories = [...new Set(expenses.map((e) => e.category))]

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-cyan-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <button
            onClick={() => {
              useAuthStore.getState().logout()
              navigate('/login')
            }}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {loading && expenses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading expenses...</p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border-t-4 border-teal-500">
            <p className="text-gray-600 text-sm font-medium mb-2">Total Expenses</p>
            <p className="text-4xl font-bold text-gray-800">₹{totalExpenses.toFixed(2)}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-t-4 border-blue-500">
            <p className="text-gray-600 text-sm font-medium mb-2">Transactions</p>
            <p className="text-4xl font-bold text-gray-800">{expenses.length}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-t-4 border-cyan-500">
            <p className="text-gray-600 text-sm font-medium mb-2">Categories</p>
            <p className="text-4xl font-bold text-gray-800">{categories.length}</p>
          </div>
        </div>

        {/* Add Expense Button */}
        <div className="mb-8">
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-6 py-3 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white font-semibold rounded-lg shadow-lg transition"
          >
            + Add Expense
          </button>
        </div>

        {/* Add Expense Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="food">Food</option>
                    <option value="transport">Transport</option>
                    <option value="utilities">Utilities</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="shopping">Shopping</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="What did you spend on?"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-teal-500 hover:bg-teal-600 text-white font-semibold rounded-lg disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Expense'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Expenses List */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800">Recent Expenses</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Description</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Amount</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                      No expenses yet. Add one to get started!
                    </td>
                  </tr>
                ) : (
                  expenses.map((expense) => (
                    <tr key={expense.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-800">{expense.description}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-xs font-medium">
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-800">₹{expense.amount?.toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(expense.date).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
          </>
        )}
      </main>
    </div>
  )
}
