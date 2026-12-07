import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { diaryAPI } from '../api/diary'
import { useAuthStore } from '../store/authStore'
import { formatDistanceToNow } from 'date-fns'

interface DiaryEntry {
  _id: string
  title: string
  content: string
  date: string
  createdAt?: string
  mood?: string
  category?: string
}

const MOOD_OPTIONS = ['😊', '😐', '😤', '😢', '😍', '😴']
const MOOD_LABELS: { [key: string]: string } = {
  '😊': 'Happy',
  '😐': 'Calm',
  '😤': 'Stressed',
  '😢': 'Sad',
  '😍': 'Excited',
  '😴': 'Tired',
}
const CATEGORIES = ['Goals', 'Reflections', 'Spending', 'Savings', 'Budget', 'Other']

export default function DiaryPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  // Form states
  const [entries, setEntries] = useState<DiaryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', mood: '😊', category: 'Other' })
  const [editingId, setEditingId] = useState<string | null>(null)

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [moodFilter, setMoodFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest')
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')

  // Pagination
  const [itemsPerPage] = useState(5)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadEntries()
  }, [isAuthenticated, navigate])

  const loadEntries = async () => {
    setLoading(true)
    try {
      const res = await diaryAPI.getEntries(100)
      const entriesData = Array.isArray(res) ? res : (res.entries || [])
      setEntries(entriesData)
    } catch (err) {
      console.error('Error loading entries:', err)
      setEntries([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) {
      alert('Please fill in both title and content')
      return
    }

    try {
      if (editingId) {
        await diaryAPI.updateEntry(editingId, form.title, form.content, form.mood, form.category)
        setEditingId(null)
      } else {
        await diaryAPI.addEntry(form.title, form.content, form.mood, undefined, form.category)
      }
      setForm({ title: '', content: '', mood: '😊', category: 'Other' })
      setShowForm(false)
      await loadEntries()
    } catch (err) {
      console.error('Error saving entry:', err)
      alert('Failed to save entry')
    }
  }

  const handleEdit = (entry: DiaryEntry) => {
    setForm({
      title: entry.title,
      content: entry.content,
      mood: entry.mood || '😊',
      category: entry.category || 'Other',
    })
    setEditingId(entry._id)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this entry? This cannot be undone.')) return

    try {
      await diaryAPI.deleteEntry(id)
      await loadEntries()
    } catch (err) {
      console.error('Error deleting entry:', err)
      alert('Failed to delete entry')
    }
  }

  const handleCancel = () => {
    setForm({ title: '', content: '', mood: '😊', category: 'Other' })
    setEditingId(null)
    setShowForm(false)
  }

  // Filtered and sorted entries
  const filteredEntries = entries.filter((entry) => {
    const matchesSearch =
      entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchQuery.toLowerCase())

    let matchesDate = true
    if (dateFilter) {
      const entryDate = new Date(entry.date).toLocaleDateString()
      const filterDate = new Date(dateFilter).toLocaleDateString()
      matchesDate = entryDate === filterDate
    }

    const matchesMood = !moodFilter || entry.mood === moodFilter
    const matchesCategory = !categoryFilter || entry.category === categoryFilter

    return matchesSearch && matchesDate && matchesMood && matchesCategory
  })

  const sortedEntries = [...filteredEntries].sort((a, b) => {
    const dateA = new Date(a.date).getTime()
    const dateB = new Date(b.date).getTime()
    return sortBy === 'newest' ? dateB - dateA : dateA - dateB
  })

  // Calculate stats
  const totalEntries = entries.length
  const thisMonthEntries = entries.filter((e) => {
    const now = new Date()
    const entryDate = new Date(e.date)
    return entryDate.getMonth() === now.getMonth() && entryDate.getFullYear() === now.getFullYear()
  }).length

  const avgLength =
    entries.length > 0
      ? Math.round(
          entries.reduce((acc, e) => acc + e.content.split(/\s+/).filter(Boolean).length, 0) /
            entries.length
        )
      : 0

  const moodCounts = MOOD_OPTIONS.map((mood) => ({
    mood,
    count: entries.filter((e) => e.mood === mood).length,
  }))
  const mostCommonMood = moodCounts.reduce((a, b) => (a.count > b.count ? a : b), moodCounts[0])

  // Pagination
  const totalPages = Math.ceil(sortedEntries.length / itemsPerPage)
  const paginatedEntries = sortedEntries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handlePageChange = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  // Calendar view
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const currentDate = new Date()
  const daysInMonth = getDaysInMonth(currentDate)
  const firstDay = getFirstDayOfMonth(currentDate)
  const monthName = currentDate.toLocaleString('en-IN', { month: 'long', year: 'numeric' })

  const getEntriesForDate = (day: number) => {
    return entries.filter((e) => {
      const entryDate = new Date(e.date)
      return (
        entryDate.getDate() === day &&
        entryDate.getMonth() === currentDate.getMonth() &&
        entryDate.getFullYear() === currentDate.getFullYear()
      )
    })
  }

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />

      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
          {/* Header Section */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <div>
                <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>💰 Money Diary</h1>
                <p style={{ color: '#9ca3af' }}>Track your financial thoughts, goals, and reflections</p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setViewMode('list')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontWeight: '600',
                    transition: 'all 0.2s',
                    backgroundColor: viewMode === 'list' ? '#7c3aed' : '#475569',
                    color: '#ffffff',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  📋 List View
                </button>
                <button
                  onClick={() => setViewMode('calendar')}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontWeight: '600',
                    transition: 'all 0.2s',
                    backgroundColor: viewMode === 'calendar' ? '#7c3aed' : '#475569',
                    color: '#ffffff',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  📅 Calendar
                </button>
              </div>
            </div>
          </div>

          {/* New Entry Button */}
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              style={{
                marginBottom: '32px',
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)',
                color: '#ffffff',
                fontWeight: 'bold',
                borderRadius: '12px',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: '0 4px 15px rgba(124, 58, 237, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(124, 58, 237, 0.4)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(124, 58, 237, 0.3)'
              }}
            >
              ✍️ Write New Entry
            </button>
          )}

          {/* Entry Form */}
          {showForm && (
            <div
              className="mb-8 animate-scaleIn rounded-2xl p-6 border"
              style={{
                background: 'linear-gradient(to bottom right, rgba(45, 27, 105, 0.4), rgba(26, 14, 63, 0.4))',
                borderColor: 'rgba(124, 58, 237, 0.3)',
              }}
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-4">
                    {editingId ? '✏️ Edit Entry' : '✍️ New Diary Entry'}
                  </h2>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">Title</label>
                  <input
                    type="text"
                    placeholder="e.g., Monthly Savings Goal, Budget Reflections..."
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 text-white placeholder-gray-500 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Mood</label>
                    <div className="flex gap-2 flex-wrap">
                      {MOOD_OPTIONS.map((mood) => (
                        <button
                          key={mood}
                          type="button"
                          onClick={() => setForm({ ...form, mood })}
                          className={`text-2xl p-2 rounded-lg transition-all ${
                            form.mood === mood
                              ? 'bg-purple-600 scale-110'
                              : 'bg-white/5 hover:bg-white/10'
                          }`}
                          title={MOOD_LABELS[mood]}
                        >
                          {mood}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 text-white rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">Your Thoughts</label>
                  <textarea
                    placeholder="Share your financial thoughts, goals, spending habits, or money-related reflections... You can write as much as you'd like!"
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 text-white placeholder-gray-500 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all resize-none"
                    rows={6}
                    required
                  />
                  <p className="mt-2 text-xs text-gray-400">
                    {form.content.length} characters • {form.content.split(/\s+/).filter(Boolean).length} words
                  </p>
                </div>

                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <p className="text-xs text-gray-400 font-semibold mb-2">💡 Pro Tips:</p>
                  <ul className="text-xs text-gray-500 space-y-1">
                    <li>• Be specific about amounts (e.g., ₹500 saved)</li>
                    <li>• Track spending patterns and goals clearly</li>
                    <li>• Note your mood when making financial decisions</li>
                  </ul>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg"
                  >
                    {editingId ? '💾 Update Entry' : '💾 Save Entry'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-lg transition-all duration-300"
                  >
                    ✕ Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Stats Cards - Premium Gradient Style */}
          {!loading && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
              {[
                { icon: '📔', label: 'Total Entries', value: totalEntries, gradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)' },
                { icon: '📅', label: 'This Month', value: thisMonthEntries, gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
                { icon: '📊', label: 'Avg Entry Length', value: avgLength, gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', suffix: ' words' },
                { icon: mostCommonMood.mood, label: 'Most Common', value: mostCommonMood.mood, gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)', isEmoji: true },
              ].map((stat, i) => (
                <div
                  key={i}
                  style={{
                    background: stat.gradient,
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '16px',
                    padding: '20px',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.2s',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <span style={{ fontSize: '24px' }}>{stat.icon}</span>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#86efac', backgroundColor: 'rgba(34,197,94,0.3)', padding: '4px 8px', borderRadius: '4px' }}>↑ 12%</span>
                  </div>
                  <p style={{ color: '#d1d5db', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>{stat.label}</p>
                  <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffffff' }}>
                    {stat.isEmoji ? stat.value : `${stat.value}${stat.suffix || ''}`}
                  </h3>
                </div>
              ))}
            </div>
          )}

          {/* Search and Filters */}
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 mb-8 border border-white/10 animate-slideIn">
            <h3 className="text-white font-bold mb-4">🔍 Search & Filter</h3>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">Search</label>
                <input
                  type="text"
                  placeholder="Title or content..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 text-white placeholder-gray-500 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">Date</label>
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 text-white rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">Mood</label>
                <select
                  value={moodFilter}
                  onChange={(e) => {
                    setMoodFilter(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 text-white rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-sm"
                >
                  <option value="">All Moods</option>
                  {MOOD_OPTIONS.map((mood) => (
                    <option key={mood} value={mood}>
                      {mood} {MOOD_LABELS[mood]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">Category</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 text-white rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-sm"
                >
                  <option value="">All Categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">Sort</label>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as 'newest' | 'oldest')
                    setCurrentPage(1)
                  }}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 text-white rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-sm"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                </select>
              </div>
            </div>

            {(searchQuery || dateFilter || moodFilter || categoryFilter) && (
              <button
                onClick={() => {
                  setSearchQuery('')
                  setDateFilter('')
                  setMoodFilter('')
                  setCategoryFilter('')
                  setCurrentPage(1)
                }}
                className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 text-gray-300 text-sm rounded-lg transition-colors"
              >
                ✕ Clear Filters
              </button>
            )}
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            </div>
          )}

          {/* Empty State */}
          {!loading && sortedEntries.length === 0 && (
            <div
              className="rounded-2xl p-16 text-center border animate-fadeIn"
              style={{ background: 'rgba(255, 255, 255, 0.05)', borderColor: 'rgba(255, 255, 255, 0.1)' }}
            >
              <p className="text-5xl mb-4">📝</p>
              <p className="text-xl font-bold text-white mb-2">
                {searchQuery || dateFilter || moodFilter || categoryFilter ? 'No entries found' : 'No diary entries yet'}
              </p>
              <p className="text-gray-400 mb-6">
                {searchQuery || dateFilter || moodFilter || categoryFilter
                  ? 'Try adjusting your search or filters'
                  : 'Start writing your first money diary entry to reflect on your finances!'}
              </p>
            </div>
          )}

          {/* List View */}
          {!loading && viewMode === 'list' && paginatedEntries.length > 0 && (
            <div className="space-y-6 animate-fadeIn">
              {paginatedEntries.map((entry) => (
                <div
                  key={entry._id}
                  className="rounded-2xl p-6 border transition-all duration-300 hover:shadow-xl group"
                  style={{
                    background: 'linear-gradient(to bottom right, rgba(30, 30, 50, 0.6), rgba(20, 20, 35, 0.6))',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(124, 58, 237, 0.5)'
                    e.currentTarget.style.boxShadow = '0 20px 40px rgba(124, 58, 237, 0.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{entry.mood || '😊'}</span>
                        <div>
                          <h3 className="text-xl font-bold text-white">{entry.title}</h3>
                          <span className="inline-block text-xs bg-purple-900/30 text-purple-200 px-2 py-1 rounded mt-1">
                            {entry.category || 'Other'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                        <span>📅 {new Date(entry.date).toLocaleDateString('en-IN')}</span>
                        <span>🕐 {new Date(entry.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                        <span>{formatDistanceToNow(new Date(entry.date), { addSuffix: true })}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(entry)}
                        className="p-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded-lg transition-all"
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(entry._id)}
                        className="p-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg transition-all"
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <p className="text-gray-300 leading-relaxed mb-4 line-clamp-3">{entry.content}</p>

                  <div className="flex gap-6 pt-4 border-t border-white/10 text-xs text-gray-500">
                    <span>📝 {entry.content.split(/\s+/).filter(Boolean).length} words</span>
                    <span>✍️ {entry.content.length} characters</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Calendar View */}
          {!loading && viewMode === 'calendar' && (
            <div
              className="rounded-2xl p-6 border animate-fadeIn"
              style={{ background: 'rgba(255, 255, 255, 0.05)', borderColor: 'rgba(255, 255, 255, 0.1)' }}
            >
              <h3 className="text-white font-bold mb-6">{monthName}</h3>

              <div className="grid grid-cols-7 gap-2 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="text-center text-xs font-bold text-gray-400 py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square"></div>
                ))}

                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1
                  const dayEntries = getEntriesForDate(day)
                  return (
                    <div
                      key={day}
                      className="aspect-square p-2 rounded-lg border border-white/10 hover:border-purple-500/50 transition-all cursor-pointer hover:bg-white/5"
                    >
                      <div className="text-sm font-bold text-white mb-1">{day}</div>
                      <div className="text-xs text-gray-400">{dayEntries.length} entries</div>
                      {dayEntries.length > 0 && (
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {dayEntries.slice(0, 2).map((e, idx) => (
                            <span key={idx} className="text-lg">
                              {e.mood || '📔'}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Pagination */}
          {!loading && viewMode === 'list' && totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12 mb-8 animate-fadeIn">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                ← Previous
              </button>

              <div className="flex gap-2">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1
                  const isActive = pageNum === currentPage
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                        isActive
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/10 text-gray-300 hover:bg-white/20'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                })}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                Next →
              </button>

              <span className="text-gray-400 text-sm ml-4">
                Page {currentPage} of {totalPages}
              </span>
            </div>
          )}

          <div className="mt-16"></div>
        </div>
      </div>
    </div>
  )
}
