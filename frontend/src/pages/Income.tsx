import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { incomeAPI } from '../api/income'
import { useAuthStore } from '../store/authStore'
import type { Income } from '../types'

export default function IncomePage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [incomes, setIncomes] = useState<Income[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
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

  const totalIncome = incomes.reduce((sum, inc) => sum + inc.amount, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-teal-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gradient">💵 Income Management</h1>
            <p className="text-xs text-gray-500 mt-1">Track all your income sources</p>
          </div>
          <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
            ← Back
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Total Income Card */}
        <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-200 animate-fadeIn">
          <div className="text-sm font-semibold text-green-700 uppercase">Total Income</div>
          <div className="text-5xl font-bold text-green-900 mt-3">
            ₹{totalIncome.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-sm text-green-600 mt-2">{incomes.length} income entries</div>
        </div>

        {/* Add Button */}
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          ➕ Add Income
        </button>

        {/* Add Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="card animate-scaleIn space-y-4">
            <h2 className="text-xl font-bold text-teal-900">Add Income</h2>
            <input
              type="number"
              placeholder="Amount"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="input"
              required
            />
            <input
              type="text"
              placeholder="Source (Salary, Freelance, etc.)"
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
              className="input"
              required
            />
            <textarea
              placeholder="Notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input h-24"
            />
            <div className="flex gap-2">
              <button type="submit" className="btn btn-primary flex-1">
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Income List */}
        <div>
          <h2 className="text-2xl font-bold text-teal-900 mb-4">Income History</h2>
          {loading ? (
            <div className="text-center py-12 text-gray-500">Loading...</div>
          ) : incomes.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-500 text-lg">No income recorded yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {incomes.slice().reverse().map((inc) => (
                <div key={inc.id} className="card flex justify-between items-center hover:shadow-lg transition animate-slideIn">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{inc.source}</p>
                    {inc.notes && <p className="text-sm text-gray-600 mt-1">{inc.notes}</p>}
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(inc.date).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-xl font-bold text-green-600">+₹{inc.amount.toLocaleString('en-IN')}</p>
                    <button
                      onClick={() => handleDelete(inc.id)}
                      className="btn btn-danger btn-sm"
                    >
                      🗑️
                    </button>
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
