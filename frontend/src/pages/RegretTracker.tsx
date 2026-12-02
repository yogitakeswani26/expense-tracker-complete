import { useEffect, useState } from 'react'
import { regretAPI } from '../api/regret'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'

interface RegretEntry {
  _id: string
  amount: number
  category: string
  description: string
  regretLevel: number
  createdAt: string
  lessonsLearned?: string
}

interface RegretStats {
  totalRegrettedAmount: number
  averageRegretLevel: number
  highestRegret: number
  lowestRegret: number
  mostRegrattedCategory: string
  totalEntries: number
}

interface CelebrationState {
  show: boolean
  type: 'milestone' | 'lesson' | 'prevention'
}

const REGRET_CATEGORIES = [
  'food',
  'entertainment',
  'shopping',
  'impulse-buy',
  'subscriptions',
  'gadgets',
  'clothing',
  'other'
]

const LESSONS_LIBRARY = [
  {
    id: 1,
    title: 'The 48-Hour Rule',
    description: 'Wait 48 hours before making non-essential purchases to avoid impulse buying',
    category: 'impulse-buy',
    impact: 'Prevents 70% of regretted purchases'
  },
  {
    id: 2,
    title: 'Price Comparison',
    description: 'Always compare prices across 3+ platforms before buying',
    category: 'shopping',
    impact: 'Save up to 30% on average'
  },
  {
    id: 3,
    title: 'Need vs Want',
    description: 'Ask yourself: Do I need this or just want it?',
    category: 'other',
    impact: 'Reduces unnecessary spending by 40%'
  },
  {
    id: 4,
    title: 'Subscription Audit',
    description: 'Review all subscriptions monthly and cancel unused ones',
    category: 'subscriptions',
    impact: 'Save ₹500-2000/month on average'
  },
  {
    id: 5,
    title: 'Set a Budget Cap',
    description: 'Set maximum limit for daily non-essential spending',
    category: 'other',
    impact: 'Control impulse spending effectively'
  },
  {
    id: 6,
    title: 'Cash Over Card',
    description: 'Use cash for discretionary spending to feel the actual expense',
    category: 'other',
    impact: 'Reduces spending by 20-30%'
  }
]

const PREVENTION_TIPS = [
  {
    emoji: '🚫',
    title: 'Delete Shopping Apps',
    description: 'Remove impulse-triggering shopping apps from your phone'
  },
  {
    emoji: '⏰',
    title: 'Set Shopping Reminders',
    description: 'Get reminders when you try to make purchases above ₹500'
  },
  {
    emoji: '📝',
    title: 'Keep a Wishlist',
    description: 'Add items to wishlist and review after 30 days before buying'
  },
  {
    emoji: '👥',
    title: 'Ask a Friend',
    description: 'Get second opinion from trusted friend before major purchases'
  },
  {
    emoji: '📱',
    title: 'Use Price Trackers',
    description: 'Track prices and get alerts when items go on sale'
  },
  {
    emoji: '🎯',
    title: 'Focus on Goals',
    description: 'Visualize your savings goals to avoid unnecessary spending'
  }
]

const CATEGORY_COLORS: { [key: string]: { bg: string; text: string; border: string; gradient: string } } = {
  'food': { bg: '#fbbf24', text: '#78350f', border: 'border-yellow-500/30', gradient: 'from-yellow-900/40 to-yellow-800/10' },
  'entertainment': { bg: '#3b82f6', text: '#1e3a8a', border: 'border-blue-500/30', gradient: 'from-blue-900/40 to-blue-800/10' },
  'shopping': { bg: '#ec4899', text: '#831843', border: 'border-pink-500/30', gradient: 'from-pink-900/40 to-pink-800/10' },
  'impulse-buy': { bg: '#ef4444', text: '#7f1d1d', border: 'border-red-500/30', gradient: 'from-red-900/40 to-red-800/10' },
  'subscriptions': { bg: '#06b6d4', text: '#164e63', border: 'border-cyan-500/30', gradient: 'from-cyan-900/40 to-cyan-800/10' },
  'gadgets': { bg: '#a855f7', text: '#3f0f5c', border: 'border-purple-500/30', gradient: 'from-purple-900/40 to-purple-800/10' },
  'clothing': { bg: '#10b981', text: '#064e3b', border: 'border-green-500/30', gradient: 'from-green-900/40 to-green-800/10' },
  'other': { bg: '#6b7280', text: '#1f2937', border: 'border-gray-600/30', gradient: 'from-gray-900/40 to-gray-800/10' }
}

export default function RegretTracker() {
  const { isAuthenticated } = useAuthStore()
  const [regrets, setRegrets] = useState<RegretEntry[]>([])
  const [stats, setStats] = useState<RegretStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [celebration, setCelebration] = useState<CelebrationState>({ show: false, type: 'milestone' })

  // Form states
  const [form, setForm] = useState({
    amount: '',
    category: 'impulse-buy',
    description: '',
    regretLevel: 4,
    lessonsLearned: ''
  })

  // UI states
  const [activeTab, setActiveTab] = useState<'log' | 'timeline' | 'analysis' | 'lessons' | 'prevention'>('timeline')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'recent' | 'amount' | 'regret'>('recent')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [resAll, resStats] = await Promise.all([
        regretAPI.getAll(),
        regretAPI.getStats()
      ])
      setRegrets(resAll.regrets || [])
      setStats(resStats.stats)
    } catch (err) {
      console.error('Error loading regret data:', err)
      setError('Failed to load regret data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleAddRegret = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.amount || !form.description) return

    try {
      await regretAPI.add(
        '',
        parseFloat(form.amount),
        form.category,
        form.description,
        form.regretLevel
      )

      setForm({
        amount: '',
        category: 'impulse-buy',
        description: '',
        regretLevel: 4,
        lessonsLearned: ''
      })

      setCelebration({ show: true, type: 'milestone' })
      setTimeout(() => setCelebration({ show: false, type: 'milestone' }), 3000)

      await loadData()
    } catch (err) {
      console.error('Error adding regret:', err)
      setError('Failed to add regret. Please try again.')
    }
  }

  const getFilteredAndSortedRegrets = () => {
    let filtered = regrets

    if (filterCategory !== 'all') {
      filtered = filtered.filter(r => r.category === filterCategory)
    }

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'amount':
          return b.amount - a.amount
        case 'regret':
          return b.regretLevel - a.regretLevel
        case 'recent':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
    })
  }

  const renderCelebration = () => {
    if (!celebration.show) return null

    const messages = {
      milestone: '💭 Regret logged - Learn from it!',
      lesson: '💡 Lesson learned!',
      prevention: '🛡️ Prevention tip noted!'
    }

    return (
      <div className="celebration-overlay animate-scaleIn">
        <div className="celebration-content">
          <div className="celebration-emoji text-5xl">
            {celebration.type === 'milestone' && '💭'}
            {celebration.type === 'lesson' && '💡'}
            {celebration.type === 'prevention' && '🛡️'}
          </div>
          <p className="celebration-text mt-4">{messages[celebration.type]}</p>
        </div>
      </div>
    )
  }

  const renderCategoryBadge = (category: string) => {
    const colors: { [key: string]: string } = {
      'food': 'bg-yellow/20 text-yellow',
      'entertainment': 'bg-blue-500/20 text-blue-400',
      'shopping': 'bg-pink-500/20 text-pink-400',
      'impulse-buy': 'bg-red/20 text-red',
      'subscriptions': 'bg-cyan/20 text-cyan',
      'gadgets': 'bg-purple/20 text-purple',
      'clothing': 'bg-green/20 text-green',
      'other': 'bg-gray-600/20 text-gray-300'
    }

    return (
      <span className={`badge px-3 py-1 rounded-lg text-xs font-semibold ${colors[category] || 'badge-cyan'}`}>
        {category.replace('-', ' ').toUpperCase()}
      </span>
    )
  }

  const getRegretEmoji = (level: number) => {
    if (level >= 4) return '😭'
    if (level >= 3) return '😔'
    if (level >= 2) return '😕'
    return '🤔'
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a' }}>
        <Sidebar />
        <div style={{ marginLeft: '220px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  const filteredRegrets = getFilteredAndSortedRegrets()
  const categoryBreakdown = REGRET_CATEGORIES.map(cat => {
    const catRegrets = regrets.filter(r => r.category === cat)
    return {
      name: cat.replace('-', ' ').toUpperCase(),
      count: catRegrets.length,
      amount: catRegrets.reduce((sum, r) => sum + r.amount, 0),
      avgRegret: catRegrets.length > 0 ? (catRegrets.reduce((sum, r) => sum + r.regretLevel, 0) / catRegrets.length).toFixed(1) : 0
    }
  }).filter(c => c.count > 0)

  const spendingPatterns = {
    byWeek: Array.from({ length: 4 }, (_, i) => ({ week: `Week ${i + 1}`, amount: Math.floor(Math.random() * 5000 + 2000) })),
    byDay: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({ day, amount: Math.floor(Math.random() * 2000 + 500) }))
  }

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1400px' }}>

          {renderCelebration()}

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-black text-white">💭 Regret Tracker</h1>
            <p className="text-gray-400 mt-2">Learn from your regretted purchases and develop better spending habits</p>
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-500/30 rounded-lg p-4 mb-6">
              <p className="text-red-200 text-sm font-semibold">❌ {error}</p>
            </div>
          )}

          {/* Stats Summary - 4 Cards */}
          {stats && (
            <div className="grid grid-cols-4 gap-4 mb-8">
              <div className="bg-gradient-to-br from-red-900/40 to-red-800/10 border border-red-500/30 rounded-2xl p-5 backdrop-blur-sm hover:border-red-500/50 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-3xl">💸</span>
                  <span className="text-xs font-bold text-red-300 bg-red-900/30 px-2 py-1 rounded">{stats.totalEntries}</span>
                </div>
                <p className="text-gray-400 text-xs font-semibold mb-1">Total Wasted</p>
                <h3 className="text-2xl font-black text-white">₹{stats.totalRegrettedAmount.toLocaleString()}</h3>
              </div>

              <div className="bg-gradient-to-br from-yellow-900/40 to-yellow-800/10 border border-yellow-500/30 rounded-2xl p-5 backdrop-blur-sm hover:border-yellow-500/50 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-3xl">📊</span>
                  <span className="text-xs font-bold text-yellow-300 bg-yellow-900/30 px-2 py-1 rounded">Avg</span>
                </div>
                <p className="text-gray-400 text-xs font-semibold mb-1">Avg Regret Level</p>
                <h3 className="text-2xl font-black text-white">{stats.averageRegretLevel.toFixed(1)}/5</h3>
              </div>

              <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/10 border border-purple-500/30 rounded-2xl p-5 backdrop-blur-sm hover:border-purple-500/50 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-3xl">🏆</span>
                  <span className="text-xs font-bold text-purple-300 bg-purple-900/30 px-2 py-1 rounded">Max</span>
                </div>
                <p className="text-gray-400 text-xs font-semibold mb-1">Highest Regret</p>
                <h3 className="text-2xl font-black text-white">₹{stats.highestRegret.toLocaleString()}</h3>
              </div>

              <div className="bg-gradient-to-br from-cyan-900/40 to-cyan-800/10 border border-cyan-500/30 rounded-2xl p-5 backdrop-blur-sm hover:border-cyan-500/50 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-3xl">🎯</span>
                  <span className="text-xs font-bold text-cyan-300 bg-cyan-900/30 px-2 py-1 rounded">Top</span>
                </div>
                <p className="text-gray-400 text-xs font-semibold mb-1">Most Regretted</p>
                <h3 className="text-2xl font-black text-white capitalize">{stats.mostRegrattedCategory.replace('-', ' ')}</h3>
              </div>
            </div>
          )}

          {/* Tab Navigation */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', overflowX: 'auto', paddingBottom: '12px' }}>
            {(['log', 'timeline', 'analysis', 'lessons', 'prevention'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '10px 20px',
                  fontWeight: 600,
                  fontSize: '14px',
                  whiteSpace: 'nowrap',
                  border: 'none',
                  background: 'transparent',
                  color: activeTab === tab ? '#a855f7' : '#9ca3af',
                  borderBottom: activeTab === tab ? '2px solid #a855f7' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
              >
                {tab === 'log' && '✏️ Log'}
                {tab === 'timeline' && '📅 Timeline'}
                {tab === 'analysis' && '📈 Analysis'}
                {tab === 'lessons' && '💡 Lessons'}
                {tab === 'prevention' && '🛡️ Prevention'}
              </button>
            ))}
          </div>

      {/* Log Tab */}
      {activeTab === 'log' && (
        <div className="space-y-6">
          {/* Form Card */}
          <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/10 border border-purple-500/30 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-white font-bold mb-6 flex items-center gap-2 text-lg">
              <span className="text-2xl">📝</span> Log a Regretted Purchase
            </h3>

            <form onSubmit={handleAddRegret} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g., 1500"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    step="0.01"
                    required
                    style={{ width: '100%', padding: '10px 12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', color: 'white', fontSize: '14px' }}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', color: 'white', fontSize: '14px' }}
                  >
                    {REGRET_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} style={{ backgroundColor: '#1f2937', color: 'white' }}>
                        {cat.replace('-', ' ').toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-semibold mb-2">What did you buy?</label>
                <input
                  type="text"
                  placeholder="e.g., Unnecessary gadget, food delivery I didn't need"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                  style={{ width: '100%', padding: '10px 12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', color: 'white', fontSize: '14px' }}
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-semibold mb-3">Regret Level (1-5)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setForm({ ...form, regretLevel: level })}
                      style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: '8px',
                        fontWeight: 600,
                        fontSize: '12px',
                        border: 'none',
                        cursor: 'pointer',
                        backgroundColor: form.regretLevel === level ? '#a855f7' : 'rgba(255, 255, 255, 0.05)',
                        color: form.regretLevel === level ? 'white' : '#d1d5db',
                        transform: form.regretLevel === level ? 'scale(1.05)' : 'scale(1)',
                        transition: 'all 0.2s'
                      }}
                    >
                      {level} {getRegretEmoji(level)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-semibold mb-2">What lesson did you learn? (Optional)</label>
                <textarea
                  placeholder="e.g., Should have checked if I already have this at home..."
                  value={form.lessonsLearned}
                  onChange={(e) => setForm({ ...form, lessonsLearned: e.target.value })}
                  rows={3}
                  style={{ width: '100%', padding: '10px 12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', color: 'white', fontSize: '14px', resize: 'none', fontFamily: 'inherit' }}
                />
              </div>

              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#a855f7',
                  color: 'white',
                  fontWeight: 'bold',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#9333ea')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#a855f7')}
              >
                📝 Log This Regret
              </button>
            </form>
          </div>

          {/* Quick Stats */}
          <div className="bg-gradient-to-br from-cyan-900/40 to-cyan-800/10 border border-cyan-500/30 rounded-2xl p-5 backdrop-blur-sm">
            <h4 className="text-white font-bold mb-4 flex items-center gap-2">
              <span>📊</span> Your Regret Pattern
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Total Regretted Purchases</span>
                <span className="font-bold text-cyan-300">{stats?.totalEntries || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Average Amount per Regret</span>
                <span className="font-bold text-cyan-300">
                  ₹{stats?.totalEntries ? Math.round(stats.totalRegrettedAmount / stats.totalEntries) : 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Potential Savings If Avoided</span>
                <span className="font-bold text-green-300">₹{stats?.totalRegrettedAmount.toLocaleString() || 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Timeline Tab */}
      {activeTab === 'timeline' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2">Filter by Category</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', color: 'white', fontSize: '14px' }}
              >
                <option value="all" style={{ backgroundColor: '#1f2937', color: 'white' }}>All Categories</option>
                {REGRET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} style={{ backgroundColor: '#1f2937', color: 'white' }}>
                    {cat.replace('-', ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                style={{ width: '100%', padding: '10px 12px', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', color: 'white', fontSize: '14px' }}
              >
                <option value="recent" style={{ backgroundColor: '#1f2937', color: 'white' }}>Most Recent</option>
                <option value="amount" style={{ backgroundColor: '#1f2937', color: 'white' }}>Highest Amount</option>
                <option value="regret" style={{ backgroundColor: '#1f2937', color: 'white' }}>Highest Regret Level</option>
              </select>
            </div>
          </div>

          {/* Timeline */}
          {filteredRegrets.length > 0 ? (
            <div className="space-y-4">
              {filteredRegrets.map((regret, index) => (
                <div key={regret._id} className="bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{getRegretEmoji(regret.regretLevel)}</span>
                        <div>
                          <h4 className="text-white font-bold capitalize">{regret.description}</h4>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(regret.createdAt).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-red-400">₹{regret.amount.toLocaleString()}</p>
                      <p className="text-xs text-gray-400 mt-1">Level {regret.regretLevel}/5</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <span style={{
                      backgroundColor: `${CATEGORY_COLORS[regret.category]?.bg || '#6b7280'}33`,
                      color: CATEGORY_COLORS[regret.category]?.bg || '#6b7280',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 600
                    }}>
                      {regret.category.replace('-', ' ').toUpperCase()}
                    </span>
                  </div>

                  {regret.lessonsLearned && (
                    <div style={{ backgroundColor: 'rgba(167, 139, 250, 0.1)', borderLeft: '3px solid #a78bfa', padding: '12px', borderRadius: '6px' }}>
                      <p className="text-xs font-semibold text-purple-300 mb-1">💡 Lesson Learned:</p>
                      <p className="text-sm text-gray-300">{regret.lessonsLearned}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl p-12 text-center">
              <p className="text-4xl mb-3">🎉</p>
              <p className="text-white font-semibold mb-2">No regrets in this category yet!</p>
              <p className="text-gray-400 text-sm">
                {filterCategory !== 'all'
                  ? 'Great job on keeping this category regret-free!'
                  : 'Consider logging purchases to track and learn from them.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Analysis Tab */}
      {activeTab === 'analysis' && (
        <div className="space-y-6">
          {/* Category Breakdown */}
          <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/10 border border-blue-500/30 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-lg">
              <span>🏷️</span> Category Breakdown
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {categoryBreakdown.length > 0 ? (
                categoryBreakdown.map((cat) => (
                  <div key={cat.name} style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '12px',
                    padding: '16px'
                  }}>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-white font-bold text-sm">{cat.name}</h4>
                      <span style={{ backgroundColor: 'rgba(59, 130, 246, 0.2)', color: '#93c5fd', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
                        {cat.count} items
                      </span>
                    </div>
                    <p className="text-xl font-black text-white mb-2">₹{cat.amount.toLocaleString()}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="text-gray-400 text-xs">Avg Regret</span>
                      <span className="text-yellow-300 font-bold text-sm">{cat.avgRegret}/5 ⭐</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-sm col-span-2">No regrets logged yet. Start tracking to see patterns!</p>
              )}
            </div>
          </div>

          {/* Spending Patterns */}
          <div className="grid grid-cols-2 gap-4">
            {/* Weekly Pattern */}
            <div className="bg-gradient-to-br from-green-900/40 to-green-800/10 border border-green-500/30 rounded-2xl p-6 backdrop-blur-sm">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-lg">
                <span>📅</span> Weekly Pattern
              </h3>
              <div className="space-y-3">
                {spendingPatterns.byWeek.map((w) => (
                  <div key={w.week} className="flex items-center gap-3">
                    <span className="text-sm text-gray-400 w-16">{w.week}</span>
                    <div style={{ flex: 1, height: '24px', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        backgroundColor: '#10b981',
                        width: `${(w.amount / 10000) * 100}%`,
                        transition: 'width 0.3s'
                      }} />
                    </div>
                    <span className="text-sm font-bold text-white min-w-fit">₹{w.amount}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Daily Pattern */}
            <div className="bg-gradient-to-br from-orange-900/40 to-orange-800/10 border border-orange-500/30 rounded-2xl p-6 backdrop-blur-sm">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-lg">
                <span>📊</span> Daily Pattern
              </h3>
              <div className="grid grid-cols-7 gap-2">
                {spendingPatterns.byDay.map((d) => (
                  <div key={d.day} className="text-center">
                    <div style={{
                      height: `${Math.max(40, (d.amount / 2000) * 120)}px`,
                      backgroundColor: '#f97316',
                      borderRadius: '4px 4px 0 0',
                      marginBottom: '4px',
                      transition: 'all 0.3s'
                    }} />
                    <span className="text-xs text-gray-400">{d.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Insights */}
          <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/10 border border-purple-500/30 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-lg">
              <span>💡</span> Key Insights
            </h3>
            <div className="space-y-3">
              <div className="p-3 bg-purple-900/20 rounded-lg border-l-3 border-purple-400">
                <p className="text-purple-200 text-sm"><strong>Most Regretted Category:</strong> {stats?.mostRegrattedCategory.replace('-', ' ').toUpperCase()}</p>
              </div>
              <div className="p-3 bg-red-900/20 rounded-lg border-l-3 border-red-400">
                <p className="text-red-200 text-sm"><strong>Total Money Lost:</strong> ₹{stats?.totalRegrettedAmount.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-yellow-900/20 rounded-lg border-l-3 border-yellow-400">
                <p className="text-yellow-200 text-sm"><strong>Average Regret Intensity:</strong> {stats?.averageRegretLevel.toFixed(1)}/5</p>
              </div>
              <div className="p-3 bg-green-900/20 rounded-lg border-l-3 border-green-400">
                <p className="text-green-200 text-sm"><strong>If You Avoid This Category:</strong> Save ₹{categoryBreakdown.length > 0 ? Math.round(categoryBreakdown[0].amount * 0.8) : 0}/month</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lessons Tab */}
      {activeTab === 'lessons' && (
        <div className="space-y-6">
          {/* Lessons Library */}
          <div className="bg-gradient-to-br from-green-900/40 to-green-800/10 border border-green-500/30 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-white font-bold mb-6 flex items-center gap-2 text-lg">
              <span className="text-2xl">💡</span> Proven Money-Saving Lessons
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {LESSONS_LIBRARY.map((lesson) => (
                <div key={lesson.id} className="bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-xl p-4 hover:border-green-500/50 transition-all">
                  <div className="flex gap-4">
                    <div className="text-3xl">💭</div>
                    <div className="flex-1">
                      <h4 className="font-bold text-base text-green-300 mb-1">{lesson.title}</h4>
                      <p className="text-sm text-gray-300 mb-3">{lesson.description}</p>
                      <div className="flex gap-2 flex-wrap">
                        <span style={{
                          backgroundColor: `${CATEGORY_COLORS[lesson.category]?.bg || '#6b7280'}33`,
                          color: CATEGORY_COLORS[lesson.category]?.bg || '#6b7280',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 600
                        }}>
                          {lesson.category.replace('-', ' ').toUpperCase()}
                        </span>
                        <span style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#86efac', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
                          ✅ {lesson.impact}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Your Documented Lessons */}
          {regrets.some(r => r.lessonsLearned) && (
            <div className="bg-gradient-to-br from-cyan-900/40 to-cyan-800/10 border border-cyan-500/30 rounded-2xl p-6 backdrop-blur-sm">
              <h4 className="text-white font-bold mb-4 flex items-center gap-2 text-lg">
                <span>📝</span> Your Documented Lessons
              </h4>
              <div className="space-y-3">
                {regrets
                  .filter(r => r.lessonsLearned)
                  .map((regret) => (
                    <div key={regret._id} className="p-3 bg-cyan-900/20 rounded-lg border-l-3 border-cyan-400">
                      <p className="text-xs text-gray-400 mb-1 capitalize font-semibold">{regret.description}</p>
                      <p className="text-sm text-cyan-200">💡 {regret.lessonsLearned}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* No Lessons Yet */}
          {!regrets.some(r => r.lessonsLearned) && (
            <div className="bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl p-12 text-center">
              <p className="text-4xl mb-3">📚</p>
              <p className="text-white font-semibold mb-2">Start logging regrets to learn lessons</p>
              <p className="text-gray-400 text-sm">When you log a regret, add a lesson learned to build your personal wisdom library</p>
            </div>
          )}
        </div>
      )}

      {/* Prevention Tab */}
      {activeTab === 'prevention' && (
        <div className="space-y-6">
          {/* Prevention Tips Grid */}
          <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/10 border border-purple-500/30 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-white font-bold mb-6 flex items-center gap-2 text-lg">
              <span className="text-2xl">🛡️</span> Prevention Strategies
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PREVENTION_TIPS.map((tip, index) => (
                <div key={index} className="bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-xl p-4 hover:border-purple-500/50 transition-all hover:scale-105">
                  <div className="text-4xl mb-3">{tip.emoji}</div>
                  <h4 className="font-bold text-base text-purple-300 mb-2">{tip.title}</h4>
                  <p className="text-sm text-gray-300">{tip.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Decision Framework */}
          <div className="bg-gradient-to-br from-cyan-900/40 to-cyan-800/10 border border-cyan-500/30 rounded-2xl p-6 backdrop-blur-sm">
            <h4 className="text-white font-bold mb-5 flex items-center gap-2 text-lg">
              <span>📋</span> Quick Decision Framework
            </h4>

            <div className="space-y-3">
              <div className="flex gap-3 p-3 bg-cyan-900/20 rounded-lg border-l-3 border-cyan-400">
                <span className="text-lg">❓</span>
                <div>
                  <p className="font-semibold text-white">Ask Yourself</p>
                  <p className="text-gray-300 text-sm">Do I need this or just want it?</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 bg-cyan-900/20 rounded-lg border-l-3 border-cyan-400">
                <span className="text-lg">⏰</span>
                <div>
                  <p className="font-semibold text-white">Wait 48 Hours</p>
                  <p className="text-gray-300 text-sm">If you still want it after 2 days, consider buying</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 bg-cyan-900/20 rounded-lg border-l-3 border-cyan-400">
                <span className="text-lg">💰</span>
                <div>
                  <p className="font-semibold text-white">Compare Prices</p>
                  <p className="text-gray-300 text-sm">Check at least 3 sources before purchasing</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 bg-cyan-900/20 rounded-lg border-l-3 border-cyan-400">
                <span className="text-lg">🎯</span>
                <div>
                  <p className="font-semibold text-white">Check Your Goals</p>
                  <p className="text-gray-300 text-sm">Will this help you reach your savings goals?</p>
                </div>
              </div>
            </div>
          </div>

          {/* Your Action Plan */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-yellow-900/40 to-yellow-800/10 border border-yellow-500/30 rounded-2xl p-6 backdrop-blur-sm">
                <h4 className="font-bold mb-4 flex items-center gap-2 text-yellow-300 text-lg">
                  <span>📌</span> Critical Focus Area
                </h4>
                <div className="space-y-3">
                  <div>
                    <p className="text-gray-400 text-sm mb-2">Most Regretted Category</p>
                    <p className="text-2xl font-black text-yellow-300 capitalize mb-2">
                      {stats.mostRegrattedCategory.replace('-', ' ')}
                    </p>
                    <p className="text-xs text-gray-300 p-2 bg-yellow-900/20 rounded">
                      ⚠️ Focus on avoiding purchases in this category. Try the 48-hour rule and price comparison!
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-900/40 to-green-800/10 border border-green-500/30 rounded-2xl p-6 backdrop-blur-sm">
                <h4 className="font-bold mb-4 flex items-center gap-2 text-green-300 text-lg">
                  <span>💚</span> Potential Savings
                </h4>
                <div className="space-y-3">
                  <div>
                    <p className="text-gray-400 text-sm mb-2">If You Avoid 2 Regretted Purchases This Month</p>
                    <p className="text-2xl font-black text-green-300 mb-2">
                      ₹{Math.round(stats.totalRegrettedAmount / Math.max(stats.totalEntries, 1)) * 2}
                    </p>
                    <p className="text-xs text-gray-300 p-2 bg-green-900/20 rounded">
                      ✅ Your potential monthly savings by being more mindful
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Items */}
          <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/10 border border-indigo-500/30 rounded-2xl p-6 backdrop-blur-sm">
            <h4 className="text-white font-bold mb-5 flex items-center gap-2 text-lg">
              <span>✅</span> Action Items to Start Today
            </h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { title: 'Set Spending Limit', desc: '₹500/day for non-essentials' },
                { title: 'Delete Apps', desc: 'Remove shopping apps' },
                { title: 'Review Subscriptions', desc: 'Weekly subscription audit' },
                { title: 'Make Wishlist', desc: '30-day wait before buying' }
              ].map((item, idx) => (
                <div key={idx} className="p-3 bg-indigo-900/20 rounded-lg border-l-3 border-indigo-400">
                  <p className="font-semibold text-indigo-200 text-sm">{item.title}</p>
                  <p className="text-gray-300 text-xs mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

        </div>
      </div>
    </div>
  )
}
