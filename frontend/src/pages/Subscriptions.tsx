import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { subscriptionsAPI } from '../api/subscriptions'
import { useAuthStore } from '../store/authStore'

interface Subscription {
  _id: string
  name: string
  amount: number
  category: string
  frequency: 'weekly' | 'monthly' | 'yearly'
  nextBillingDate: string
  status?: string
}

const CATEGORY_ICONS: Record<string, string> = {
  entertainment: '🎬',
  productivity: '💼',
  health: '🏥',
  education: '📚',
  music: '🎵',
  storage: '☁️',
  gaming: '🎮',
  other: '📦',
}

const CATEGORY_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  entertainment: { bg: 'from-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400' },
  productivity: { bg: 'from-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400' },
  health: { bg: 'from-red-500/10', border: 'border-red-500/30', text: 'text-red-400' },
  education: { bg: 'from-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-400' },
  music: { bg: 'from-pink-500/10', border: 'border-pink-500/30', text: 'text-pink-400' },
  storage: { bg: 'from-cyan-500/10', border: 'border-cyan-500/30', text: 'text-cyan-400' },
  gaming: { bg: 'from-green-500/10', border: 'border-green-500/30', text: 'text-green-400' },
  other: { bg: 'from-gray-500/10', border: 'border-gray-500/30', text: 'text-gray-400' },
}

export default function SubscriptionsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [monthly, setMonthly] = useState(0)
  const [yearly, setYearly] = useState(0)
  const [form, setForm] = useState({
    name: '',
    amount: '',
    category: 'entertainment',
    frequency: 'monthly',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadSubscriptions()
  }, [isAuthenticated, navigate])

  const loadSubscriptions = async () => {
    try {
      setLoading(true)
      const res = await subscriptionsAPI.getAll()
      setSubscriptions(res.subscriptions || [])
      setMonthly(res.monthlyCost || 0)
      setYearly(res.yearlyCost || 0)
      setError('')
    } catch (err: any) {
      console.error(err)
      setError('Failed to load subscriptions')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim() || !form.amount) {
      setError('Please fill in all fields')
      return
    }

    if (parseFloat(form.amount) <= 0) {
      setError('Amount must be greater than 0')
      return
    }

    try {
      if (editingId) {
        // Update functionality - if API supports it
        // await subscriptionsAPI.update(editingId, { ... })
      } else {
        await subscriptionsAPI.create({
          name: form.name,
          amount: parseFloat(form.amount),
          category: form.category,
          frequency: form.frequency,
          nextBillingDate: new Date(),
        })
      }

      setForm({ name: '', amount: '', category: 'entertainment', frequency: 'monthly' })
      setEditingId(null)
      setShowForm(false)
      await loadSubscriptions()
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to save subscription')
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to cancel this subscription?')) {
      try {
        await subscriptionsAPI.cancel(id)
        await loadSubscriptions()
      } catch (err: any) {
        console.error(err)
        setError('Failed to cancel subscription')
      }
    }
  }

  const handleEdit = (sub: Subscription) => {
    setForm({
      name: sub.name,
      amount: sub.amount.toString(),
      category: sub.category,
      frequency: sub.frequency,
    })
    setEditingId(sub._id)
    setShowForm(true)
  }

  const handleCancel = () => {
    setForm({ name: '', amount: '', category: 'entertainment', frequency: 'monthly' })
    setEditingId(null)
    setShowForm(false)
    setError('')
  }

  const categories = Object.keys(CATEGORY_ICONS)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-sm border-b border-purple-500/20 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-5 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              🎯 Subscriptions
            </h1>
            <p className="text-xs text-slate-400 mt-1">Manage and track all your recurring payments</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-600 border border-slate-600 text-slate-200 font-medium transition-all hover:border-purple-500/50"
          >
            ← Back
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Cost Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Monthly Cost Card */}
          <div className="relative overflow-hidden rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-900/40 to-slate-900/40 p-6 backdrop-blur-sm">
            <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl -z-10" />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-400 uppercase tracking-wide">Monthly Cost</p>
                <p className="text-4xl font-bold text-purple-400 mt-2">₹{monthly.toLocaleString('en-IN')}</p>
                <p className="text-xs text-slate-500 mt-2">{subscriptions.length} active subscriptions</p>
              </div>
              <div className="text-4xl">📅</div>
            </div>
          </div>

          {/* Yearly Cost Card */}
          <div className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-900/40 to-slate-900/40 p-6 backdrop-blur-sm">
            <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl -z-10" />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-400 uppercase tracking-wide">Yearly Cost</p>
                <p className="text-4xl font-bold text-cyan-400 mt-2">₹{yearly.toLocaleString('en-IN')}</p>
                <p className="text-xs text-slate-500 mt-2">Annual spending estimation</p>
              </div>
              <div className="text-4xl">📊</div>
            </div>
          </div>
        </div>

        {/* Add Subscription Button */}
        <button
          onClick={() => {
            if (showForm) handleCancel()
            else setShowForm(true)
          }}
          className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
        >
          {showForm ? '✕ Close' : '➕ Add New Subscription'}
        </button>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="animate-scaleIn rounded-2xl border border-purple-500/20 bg-gradient-to-br from-slate-800 to-slate-900 p-6 backdrop-blur-sm">
            <h2 className="text-xl font-bold text-white mb-4">
              {editingId ? '✏️ Edit Subscription' : '➕ New Subscription'}
            </h2>

            {error && (
              <div className="mb-4 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium">
                ❌ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Subscription Name */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Service Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Netflix, Spotify"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    required
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Monthly Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="0"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    required
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_ICONS[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Frequency */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Billing Frequency</label>
                  <select
                    value={form.frequency}
                    onChange={(e) => setForm({ ...form, frequency: e.target.value as any })}
                    className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                  >
                    <option value="weekly">📆 Weekly</option>
                    <option value="monthly">📅 Monthly</option>
                    <option value="yearly">📊 Yearly</option>
                  </select>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold transition-all"
                >
                  {editingId ? '💾 Update Subscription' : '➕ Add Subscription'}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 px-4 py-2 rounded-lg bg-slate-700/50 hover:bg-slate-600 border border-slate-600 text-slate-200 font-semibold transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Subscriptions List */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Your Subscriptions</h2>

          {loading ? (
            <div className="text-center py-16">
              <div className="inline-block">
                <div className="w-12 h-12 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
              </div>
              <p className="text-slate-400 mt-4">Loading subscriptions...</p>
            </div>
          ) : subscriptions.length === 0 ? (
            <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-12 text-center">
              <p className="text-5xl mb-4">🎁</p>
              <p className="text-slate-400 text-lg">No subscriptions yet</p>
              <p className="text-slate-500 text-sm mt-2">Add your first subscription to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subscriptions.map((sub) => {
                const colors = CATEGORY_COLORS[sub.category] || CATEGORY_COLORS.other
                const icon = CATEGORY_ICONS[sub.category] || CATEGORY_ICONS.other

                return (
                  <div
                    key={sub._id}
                    className={`group relative rounded-xl border ${colors.border} bg-gradient-to-br ${colors.bg} to-slate-900/40 p-5 backdrop-blur-sm transition-all hover:border-opacity-100 hover:shadow-lg hover:shadow-purple-500/10`}
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 opacity-10 blur-2xl rounded-full -z-10" />

                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="text-3xl">{icon}</div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-white truncate">{sub.name}</h3>
                          <p className="text-xs text-slate-400 capitalize">
                            {sub.category} • {sub.frequency}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(sub)}
                          className="p-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 transition-colors"
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(sub._id)}
                          className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-colors"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="mb-4 pb-4 border-b border-slate-600/30">
                      <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Monthly Cost</p>
                      <p className={`text-2xl font-bold ${colors.text}`}>₹{sub.amount.toLocaleString('en-IN')}</p>
                    </div>

                    {/* Next Billing */}
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <p className="text-slate-500">Next Billing</p>
                        <p className="text-slate-300 font-medium">
                          {new Date(sub.nextBillingDate).toLocaleDateString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(sub._id)}
                        className="hidden group-hover:block px-3 py-1 rounded-full bg-red-500/20 hover:bg-red-500/30 text-red-400 font-medium transition-colors text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Category Summary */}
        {subscriptions.length > 0 && (
          <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-6">
            <h3 className="text-lg font-bold text-white mb-4">📊 Category Breakdown</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(
                subscriptions.reduce(
                  (acc, sub) => {
                    acc[sub.category] = (acc[sub.category] || 0) + sub.amount
                    return acc
                  },
                  {} as Record<string, number>
                )
              )
                .sort(([, a], [, b]) => b - a)
                .map(([category, amount]) => (
                  <div key={category} className="rounded-lg bg-slate-700/30 p-4 text-center">
                    <p className="text-2xl mb-2">{CATEGORY_ICONS[category]}</p>
                    <p className="text-xs text-slate-400 capitalize mb-2">{category}</p>
                    <p className="text-lg font-bold text-purple-400">₹{amount.toLocaleString('en-IN')}</p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
