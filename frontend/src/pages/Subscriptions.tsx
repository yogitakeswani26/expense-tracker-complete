import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { subscriptionsAPI } from '../api/subscriptions'
import { useAuthStore } from '../store/authStore'
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts'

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

const CATEGORY_COLORS: Record<string, { bg: string; border: string; text: string; chart: string }> = {
  entertainment: { bg: 'from-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400', chart: '#a855f7' },
  productivity: { bg: 'from-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400', chart: '#3b82f6' },
  health: { bg: 'from-red-500/10', border: 'border-red-500/30', text: 'text-red-400', chart: '#ef4444' },
  education: { bg: 'from-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-400', chart: '#eab308' },
  music: { bg: 'from-pink-500/10', border: 'border-pink-500/30', text: 'text-pink-400', chart: '#ec4899' },
  storage: { bg: 'from-cyan-500/10', border: 'border-cyan-500/30', text: 'text-cyan-400', chart: '#06b6d4' },
  gaming: { bg: 'from-green-500/10', border: 'border-green-500/30', text: 'text-green-400', chart: '#22c55e' },
  other: { bg: 'from-gray-500/10', border: 'border-gray-500/30', text: 'text-gray-400', chart: '#6b7280' },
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

  // Calculate stats
  const totalSubscriptions = subscriptions.length
  const savingsPotential = yearly * 0.1 // 10% estimated savings through negotiation

  // Prepare category breakdown data for pie chart
  const categoryData = Object.entries(
    subscriptions.reduce(
      (acc, sub) => {
        acc[sub.category] = (acc[sub.category] || 0) + sub.amount
        return acc
      },
      {} as Record<string, number>
    )
  ).map(([category, amount]) => ({
    name: category.charAt(0).toUpperCase() + category.slice(1),
    value: amount,
    color: CATEGORY_COLORS[category]?.chart || '#6b7280',
  }))

  // Prepare monthly trend data for line chart (mock data for last 6 months)
  const trendData = [
    { month: 'Jul', cost: monthly * 0.85 },
    { month: 'Aug', cost: monthly * 0.92 },
    { month: 'Sep', cost: monthly * 0.88 },
    { month: 'Oct', cost: monthly * 0.95 },
    { month: 'Nov', cost: monthly * 0.98 },
    { month: 'Dec', cost: monthly },
  ]

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {/* Header */}
        <header style={{ position: 'sticky', top: 0, zIndex: 20, backgroundColor: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', marginBottom: '32px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="text-4xl font-black text-white">📋 Manage Subscriptions</h1>
            <p className="text-gray-400 mt-1">Track and optimize all your recurring payments</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white font-semibold transition-all"
          >
            ← Back to Dashboard
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px' }}>
        {/* Stat Cards - 4 columns - PREMIUM */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
          {[
            { icon: '📅', label: 'Monthly Cost', value: monthly, gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)' },
            { icon: '📊', label: 'Yearly Cost', value: yearly, gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' },
            { icon: '📦', label: 'Total Subscriptions', value: totalSubscriptions, gradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)', isCount: true },
            { icon: '💰', label: 'Savings Potential', value: savingsPotential, gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
          ].map((card, i) => (
            <div key={i} style={{ background: card.gradient, border: '2px solid rgba(255,255,255,0.2)', borderRadius: '16px', padding: '24px', backdropFilter: 'blur(10px)', transition: 'all 0.3s ease', cursor: 'pointer', boxShadow: '0 12px 40px rgba(0,0,0,0.3)' }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-8px)'
                (e.currentTarget as HTMLElement).style.boxShadow = '0 24px 50px rgba(0,0,0,0.4)'
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 40px rgba(0,0,0,0.3)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '28px' }}>{card.icon}</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.8)', background: 'rgba(255,255,255,0.2)', padding: '4px 8px', borderRadius: '6px' }}>↑ 12%</span>
              </div>
              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px', fontWeight: '600', margin: '0 0 8px 0' }}>{card.label}</p>
              <h3 style={{ fontSize: '28px', fontWeight: '900', color: 'white', margin: 0 }}>
                {card.isCount ? card.value : `₹${card.value.toLocaleString('en-IN')}`}
              </h3>
            </div>
          ))}
        </div>

        {/* Add Subscription Button */}
        <button
          onClick={() => {
            if (showForm) handleCancel()
            else setShowForm(true)
          }}
          style={{
            width: '100%',
            padding: '14px 24px',
            background: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontWeight: '700',
            fontSize: '15px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 12px 40px rgba(168, 85, 247, 0.3)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.transform = 'scale(1.02)'
            (e.currentTarget.style as any).boxShadow = '0 20px 50px rgba(168, 85, 247, 0.4)'
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.transform = 'scale(1)'
            (e.currentTarget.style as any).boxShadow = '0 12px 40px rgba(168, 85, 247, 0.3)'
          }}
        >
          {showForm ? '✕ Close Form' : '➕ Add New Subscription'}
        </button>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="animate-in rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/50 to-slate-900/50 p-6 backdrop-blur-md space-y-4">
            <h2 className="text-2xl font-bold text-white mb-4">
              {editingId ? '✏️ Edit Subscription' : '➕ Add New Subscription'}
            </h2>

            {error && (
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-200 text-sm font-medium">
                ❌ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Subscription Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-200 mb-2">Service Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Netflix, Spotify, Adobe"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    required
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-semibold text-gray-200 mb-2">Monthly Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="0.00"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    required
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-semibold text-gray-200 mb-2">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all"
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
                  <label className="block text-sm font-semibold text-gray-200 mb-2">Billing Frequency</label>
                  <select
                    value={form.frequency}
                    onChange={(e) => setForm({ ...form, frequency: e.target.value as any })}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all"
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
                  className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-bold transition-all"
                >
                  {editingId ? '💾 Update Subscription' : '➕ Add Subscription'}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 font-semibold transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Charts Section */}
        {subscriptions.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Category Breakdown Pie Chart */}
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">📊 Category Breakdown</h3>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '8px',
                      }}
                      formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {categoryData.map((cat, i) => (
                  <div key={i} className="text-xs text-gray-300 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }}></div>
                    <span>{cat.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Monthly Trend Line Chart */}
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">📈 Monthly Trend</h3>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                    <XAxis dataKey="month" stroke="rgba(255, 255, 255, 0.5)" />
                    <YAxis stroke="rgba(255, 255, 255, 0.5)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '8px',
                      }}
                      formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="cost"
                      stroke="#a855f7"
                      dot={{ fill: '#a855f7', r: 5 }}
                      activeDot={{ r: 7 }}
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Subscriptions List */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-white">Your Subscriptions</h2>
            {subscriptions.length > 0 && <span className="text-sm text-gray-400">{totalSubscriptions} active</span>}
          </div>

          {loading ? (
            <div className="text-center py-16">
              <div className="inline-block mb-4">
                <div className="w-12 h-12 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
              </div>
              <p className="text-gray-400">Loading subscriptions...</p>
            </div>
          ) : subscriptions.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/50 to-slate-900/50 p-12 text-center">
              <p className="text-5xl mb-4">🎁</p>
              <p className="text-gray-200 text-lg font-semibold">No subscriptions yet</p>
              <p className="text-gray-400 text-sm mt-2">Add your first subscription to start tracking</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subscriptions.map((sub) => {
                const colors = CATEGORY_COLORS[sub.category] || CATEGORY_COLORS.other
                const icon = CATEGORY_ICONS[sub.category] || CATEGORY_ICONS.other

                return (
                  <div
                    key={sub._id}
                    className={`group relative rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/40 to-slate-900/40 p-5 backdrop-blur-md transition-all hover:border-white/20 hover:shadow-lg hover:shadow-purple-500/10`}
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 opacity-10 blur-2xl rounded-full -z-10" />

                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="text-3xl">{icon}</div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-white truncate">{sub.name}</h3>
                          <p className="text-xs text-gray-400 capitalize">
                            {sub.category} • {sub.frequency}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="mb-4 pb-4 border-b border-white/5">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Monthly Cost</p>
                      <p className={`text-2xl font-bold ${colors.text}`}>₹{sub.amount.toLocaleString('en-IN')}</p>
                    </div>

                    {/* Next Billing & Actions */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-xs">
                        <p className="text-gray-500">Next Billing</p>
                        <p className="text-gray-200 font-semibold">
                          {new Date(sub.nextBillingDate).toLocaleDateString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(sub)}
                        className="flex-1 px-3 py-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 text-sm font-semibold transition-colors"
                        title="Edit"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(sub._id)}
                        className="flex-1 px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-sm font-semibold transition-colors"
                        title="Cancel"
                      >
                        ✕ Cancel
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
        </main>
      </div>
    </div>
  )
}
