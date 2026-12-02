import { useEffect, useState } from 'react'
import { regretAPI } from '../api/regret'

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

export default function RegretTracker() {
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
  const [activeTab, setActiveTab] = useState<'log' | 'timeline' | 'lessons' | 'prevention'>('timeline')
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
      <div className="card animate-fadeIn">
        <h2 className="text-2xl font-bold mb-6">💭 Regret Tracker</h2>
        <div className="flex items-center justify-center py-12">
          <div className="animate-pulse text-text-secondary">Loading regret data...</div>
        </div>
      </div>
    )
  }

  const filteredRegrets = getFilteredAndSortedRegrets()

  return (
    <div className="card animate-fadeIn">
      {renderCelebration()}

      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">💭 Regret Tracker</h2>
        <p className="text-text-secondary text-sm">Learn from your regretted purchases and develop better spending habits</p>
      </div>

      {error && (
        <div className="alert alert-error mb-6">
          <span>❌ {error}</span>
        </div>
      )}

      {/* Stats Summary */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="stat-card">
            <span className="stat-label">Total Wasted</span>
            <p className="text-2xl font-bold text-red">₹{stats.totalRegrettedAmount.toLocaleString()}</p>
            <p className="text-xs text-text-secondary mt-1">{stats.totalEntries} purchases</p>
          </div>

          <div className="stat-card">
            <span className="stat-label">Avg Regret Level</span>
            <p className="text-2xl font-bold text-yellow">{stats.averageRegretLevel.toFixed(1)}/5</p>
            <p className="text-xs text-text-secondary mt-1">Intensity</p>
          </div>

          <div className="stat-card">
            <span className="stat-label">Highest Regret</span>
            <p className="text-2xl font-bold text-purple">₹{stats.highestRegret.toLocaleString()}</p>
            <p className="text-xs text-text-secondary mt-1">Purchase</p>
          </div>

          <div className="stat-card">
            <span className="stat-label">Most Regretted</span>
            <p className="text-2xl font-bold text-cyan capitalize">
              {stats.mostRegrattedCategory.replace('-', ' ')}
            </p>
            <p className="text-xs text-text-secondary mt-1">Category</p>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 border-b border-gray-700 overflow-x-auto">
        {(['log', 'timeline', 'lessons', 'prevention'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-semibold transition-all whitespace-nowrap ${
              activeTab === tab
                ? 'text-purple border-b-2 border-purple'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {tab === 'log' && '✏️ Log'}
            {tab === 'timeline' && '📅 Timeline'}
            {tab === 'lessons' && '💡 Lessons'}
            {tab === 'prevention' && '🛡️ Prevention'}
          </button>
        ))}
      </div>

      {/* Log Tab */}
      {activeTab === 'log' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-purple/10 to-cyan/10 rounded-lg border border-purple/20 p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="text-2xl">📝</span> Log a Regretted Purchase
            </h3>

            <form onSubmit={handleAddRegret} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g., 1500"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {REGRET_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.replace('-', ' ').toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">What did you buy?</label>
                <input
                  type="text"
                  placeholder="e.g., Unnecessary gadget, food delivery I didn't need"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-3">Regret Level (1-5)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setForm({ ...form, regretLevel: level })}
                      className={`flex-1 py-2 rounded font-semibold transition-all ${
                        form.regretLevel === level
                          ? 'bg-purple text-white scale-110'
                          : 'bg-bg-darker text-text-secondary hover:bg-purple/20'
                      }`}
                    >
                      {level} {getRegretEmoji(level)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">What lesson did you learn? (Optional)</label>
                <textarea
                  placeholder="e.g., Should have checked if I already have this at home..."
                  value={form.lessonsLearned}
                  onChange={(e) => setForm({ ...form, lessonsLearned: e.target.value })}
                  rows={3}
                  className="resize-none"
                />
              </div>

              <button type="submit" className="btn btn-primary w-full font-bold">
                📝 Log This Regret
              </button>
            </form>
          </div>

          {/* Quick Stats */}
          <div className="card border border-cyan/30">
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <span>📊</span> Your Regret Pattern
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">Total Regretted Purchases</span>
                <span className="font-bold text-cyan">{stats?.totalEntries || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">Average Amount per Regret</span>
                <span className="font-bold text-cyan">
                  ₹{stats?.totalEntries ? Math.round(stats.totalRegrettedAmount / stats.totalEntries) : 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">Potential Savings If Avoided</span>
                <span className="font-bold text-green">₹{stats?.totalRegrettedAmount.toLocaleString() || 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Timeline Tab */}
      {activeTab === 'timeline' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-semibold mb-2">Filter by Category</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {REGRET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.replace('-', ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-semibold mb-2">Sort By</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
                <option value="recent">Most Recent</option>
                <option value="amount">Highest Amount</option>
                <option value="regret">Highest Regret Level</option>
              </select>
            </div>
          </div>

          {/* Timeline */}
          {filteredRegrets.length > 0 ? (
            <div className="space-y-4">
              <div className="relative">
                {/* Vertical line */}
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple to-cyan"></div>

                {/* Timeline items */}
                {filteredRegrets.map((regret, index) => (
                  <div key={regret._id} className="relative ml-20 pb-6">
                    {/* Timeline dot */}
                    <div className="absolute -left-16 mt-2 w-12 h-12 rounded-full bg-gradient-to-br from-purple to-cyan flex items-center justify-center text-xl">
                      {getRegretEmoji(regret.regretLevel)}
                    </div>

                    {/* Timeline card */}
                    <div className="card hover:border-purple transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h4 className="font-bold text-base capitalize">{regret.description}</h4>
                          <p className="text-xs text-text-secondary mt-1">
                            {new Date(regret.createdAt).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-red">₹{regret.amount.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-3">
                        {renderCategoryBadge(regret.category)}
                        <span className="badge bg-yellow/20 text-yellow px-3 py-1 rounded-lg text-xs font-semibold">
                          Regret Level: {regret.regretLevel}/5
                        </span>
                      </div>

                      {regret.lessonsLearned && (
                        <div className="bg-purple/10 border-l-2 border-purple p-3 rounded">
                          <p className="text-xs font-semibold text-purple mb-1">💡 Lesson Learned:</p>
                          <p className="text-sm text-text-secondary">{regret.lessonsLearned}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card text-center py-12">
              <p className="text-4xl mb-3">🎉</p>
              <p className="text-text-primary font-semibold mb-2">No regrets in this category yet!</p>
              <p className="text-text-secondary text-sm">
                {filterCategory !== 'all'
                  ? 'Great job on keeping this category regret-free!'
                  : 'Consider logging purchases to track and learn from them.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Lessons Tab */}
      {activeTab === 'lessons' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-green/10 to-cyan/10 rounded-lg border border-green/20 p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="text-2xl">💡</span> Common Lessons from Regretted Purchases
            </h3>

            <div className="space-y-4">
              {LESSONS_LIBRARY.map((lesson) => (
                <div key={lesson.id} className="card border border-green/30 hover:border-green/60 transition-colors">
                  <div className="flex gap-4">
                    <div className="text-3xl">💭</div>
                    <div className="flex-1">
                      <h4 className="font-bold text-base text-green mb-1">{lesson.title}</h4>
                      <p className="text-sm text-text-secondary mb-2">{lesson.description}</p>
                      <div className="flex gap-3 flex-wrap">
                        <span className={renderCategoryBadge(lesson.category).props.className}>
                          {lesson.category.replace('-', ' ').toUpperCase()}
                        </span>
                        <span className="badge bg-green/20 text-green px-3 py-1 rounded-lg text-xs font-semibold">
                          {lesson.impact}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lessons from your regrets */}
          {regrets.some(r => r.lessonsLearned) && (
            <div className="card border border-cyan/30">
              <h4 className="font-bold mb-4 flex items-center gap-2">
                <span>📝</span> Your Documented Lessons
              </h4>
              <div className="space-y-3">
                {regrets
                  .filter(r => r.lessonsLearned)
                  .map((regret) => (
                    <div key={regret._id} className="p-3 bg-bg-darker rounded-lg">
                      <p className="text-xs text-text-secondary mb-1 capitalize">{regret.description}</p>
                      <p className="text-sm text-cyan">💡 {regret.lessonsLearned}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Prevention Tab */}
      {activeTab === 'prevention' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-purple/10 to-cyan/10 rounded-lg border border-purple/20 p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="text-2xl">🛡️</span> Prevention Strategies
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PREVENTION_TIPS.map((tip, index) => (
                <div key={index} className="card border border-purple/30 hover:border-purple/60 transition-colors">
                  <div className="text-4xl mb-3">{tip.emoji}</div>
                  <h4 className="font-bold text-base text-purple mb-2">{tip.title}</h4>
                  <p className="text-sm text-text-secondary">{tip.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Action Plan */}
          <div className="card bg-gradient-to-br from-yellow/10 to-orange-500/10 border border-yellow/20">
            <h4 className="font-bold mb-4 flex items-center gap-2 text-yellow">
              <span>🎯</span> Your Action Plan
            </h4>

            <div className="space-y-4">
              {stats && (
                <>
                  <div className="p-4 bg-bg-darker rounded-lg">
                    <p className="text-sm text-text-secondary mb-2">Most Regretted Category</p>
                    <p className="text-lg font-bold text-yellow capitalize">
                      {stats.mostRegrattedCategory.replace('-', ' ')}
                    </p>
                    <p className="text-xs text-text-secondary mt-2 mt-2">
                      ⚠️ Focus on avoiding purchases in this category. Try the 48-hour rule and price comparison!
                    </p>
                  </div>

                  <div className="p-4 bg-bg-darker rounded-lg">
                    <p className="text-sm text-text-secondary mb-2">Potential Monthly Savings</p>
                    <p className="text-lg font-bold text-green">
                      ₹{Math.round(stats.totalRegrettedAmount / Math.max(stats.totalEntries, 1)) * 2}
                    </p>
                    <p className="text-xs text-text-secondary mt-2">
                      If you avoid 2 regretted purchases this month
                    </p>
                  </div>

                  <div className="p-4 bg-bg-darker rounded-lg">
                    <p className="text-sm text-text-secondary mb-2">Suggested Focus</p>
                    <p className="text-xs text-text-secondary">
                      ✅ Set a daily spending limit of ₹500 for non-essential items
                      <br />
                      ✅ Delete shopping apps from your phone
                      <br />
                      ✅ Review subscriptions weekly
                      <br />
                      ✅ Keep a wishlist and wait 30 days before buying
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Quick Reference */}
          <div className="card border border-cyan/30">
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <span>📋</span> Quick Decision Framework
            </h4>

            <div className="space-y-3 text-sm">
              <div className="flex gap-3">
                <span className="text-lg">❓</span>
                <div>
                  <p className="font-semibold">Ask Yourself</p>
                  <p className="text-text-secondary">Do I need this or just want it?</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="text-lg">⏰</span>
                <div>
                  <p className="font-semibold">Wait 48 Hours</p>
                  <p className="text-text-secondary">If you still want it after 2 days, consider buying</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="text-lg">💰</span>
                <div>
                  <p className="font-semibold">Compare Prices</p>
                  <p className="text-text-secondary">Check at least 3 sources before purchasing</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="text-lg">🎯</span>
                <div>
                  <p className="font-semibold">Check Your Goals</p>
                  <p className="text-text-secondary">Will this help you reach your savings goals?</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
