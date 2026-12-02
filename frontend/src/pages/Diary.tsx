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
}

export default function DiaryPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  // Form states
  const [entries, setEntries] = useState<DiaryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', content: '' })
  const [editingId, setEditingId] = useState<string | null>(null)

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest')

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
      // Handle both array and object responses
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
        await diaryAPI.updateEntry(editingId, form.title, form.content)
        setEditingId(null)
      } else {
        await diaryAPI.addEntry(form.title, form.content)
      }
      setForm({ title: '', content: '' })
      setShowForm(false)
      await loadEntries()
    } catch (err) {
      console.error('Error saving entry:', err)
      alert('Failed to save entry')
    }
  }

  const handleEdit = (entry: DiaryEntry) => {
    setForm({ title: entry.title, content: entry.content })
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
    setForm({ title: '', content: '' })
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

    return matchesSearch && matchesDate
  })

  const sortedEntries = [...filteredEntries].sort((a, b) => {
    const dateA = new Date(a.date).getTime()
    const dateB = new Date(b.date).getTime()
    return sortBy === 'newest' ? dateB - dateA : dateA - dateB
  })

  // Pagination
  const totalPages = Math.ceil(sortedEntries.length / itemsPerPage)
  const paginatedEntries = sortedEntries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handlePageChange = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Sidebar />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-8">
          {/* Header Section */}
          <div className="mb-12 animate-fadeIn">
            <h1 className="text-5xl font-black text-white mb-2">📔 Money Diary</h1>
            <p className="text-lg text-gray-400">Track your financial thoughts, goals, and reflections</p>
          </div>

          {/* New Entry Button */}
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="mb-8 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-1 animate-slideIn"
            >
              ✍️ Write New Entry
            </button>
          )}

          {/* Entry Form */}
          {showForm && (
            <div className="card bg-gradient-to-br from-purple-900/40 to-blue-900/40 border-purple-500/30 mb-8 animate-scaleIn">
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
                    className="w-full px-4 py-3 bg-slate-700/50 border border-purple-500/30 text-white placeholder-gray-400 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">Your Thoughts</label>
                  <textarea
                    placeholder="Share your financial thoughts, goals, spending habits, or money-related reflections... You can write as much as you'd like!"
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-purple-500/30 text-white placeholder-gray-400 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all resize-none"
                    rows={6}
                    required
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    {form.content.length} characters • {form.content.split(/\s+/).filter(Boolean).length} words
                  </p>
                </div>

                <div className="bg-slate-700/30 rounded-lg p-4 border border-slate-600/30">
                  <p className="text-xs text-gray-400 font-semibold mb-2">💡 Formatting Tips:</p>
                  <ul className="text-xs text-gray-500 space-y-1">
                    <li>• Use line breaks to organize your thoughts</li>
                    <li>• Add amounts like ₹500 or amounts saved to track numbers</li>
                    <li>• Be specific about goals and improvements</li>
                  </ul>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-lg transition-all duration-300 hover:shadow-lg"
                  >
                    {editingId ? '💾 Update Entry' : '💾 Save Entry'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition-all duration-300"
                  >
                    ✕ Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Stats Cards */}
          {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 animate-fadeIn">
              <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border-purple-500/20 rounded-lg p-6 border">
                <p className="text-gray-400 text-xs uppercase tracking-wider font-semibold mb-2">Total Entries</p>
                <p className="text-3xl font-bold text-purple-300">{entries.length}</p>
              </div>
              <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border-blue-500/20 rounded-lg p-6 border">
                <p className="text-gray-400 text-xs uppercase tracking-wider font-semibold mb-2">Filtered Results</p>
                <p className="text-3xl font-bold text-blue-300">{sortedEntries.length}</p>
              </div>
              <div className="bg-gradient-to-br from-cyan-900/40 to-cyan-800/20 border-cyan-500/20 rounded-lg p-6 border">
                <p className="text-gray-400 text-xs uppercase tracking-wider font-semibold mb-2">This Page</p>
                <p className="text-3xl font-bold text-cyan-300">{paginatedEntries.length}</p>
              </div>
            </div>
          )}

          {/* Search and Filters */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 mb-8 border border-slate-700/50 animate-slideIn">
            <h3 className="text-white font-bold mb-4">🔍 Search & Filter</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">Search Entries</label>
                <input
                  type="text"
                  placeholder="Search by title or content..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 text-white placeholder-gray-500 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">Filter by Date</label>
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 text-white rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as 'newest' | 'oldest')
                    setCurrentPage(1)
                  }}
                  className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 text-white rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-sm"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>

            {(searchQuery || dateFilter) && (
              <button
                onClick={() => {
                  setSearchQuery('')
                  setDateFilter('')
                  setCurrentPage(1)
                }}
                className="mt-4 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-gray-300 text-sm rounded-lg transition-colors"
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
            <div className="card bg-slate-800/50 border-slate-700/50 text-center py-16 animate-fadeIn">
              <p className="text-5xl mb-4">📝</p>
              <p className="text-xl font-bold text-white mb-2">
                {searchQuery || dateFilter ? 'No entries found' : 'No diary entries yet'}
              </p>
              <p className="text-gray-400 mb-6">
                {searchQuery || dateFilter
                  ? 'Try adjusting your search or filters'
                  : 'Start writing your first money diary entry to reflect on your finances!'}
              </p>
              {(searchQuery || dateFilter) && (
                <button
                  onClick={() => {
                    setSearchQuery('')
                    setDateFilter('')
                    setCurrentPage(1)
                  }}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-lg transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}

          {/* Entries List */}
          {!loading && paginatedEntries.length > 0 && (
            <div className="space-y-6 animate-fadeIn">
              {paginatedEntries.map((entry, idx) => (
                <div
                  key={entry._id || idx}
                  className="card bg-gradient-to-br from-slate-800 to-slate-800/50 border-slate-700/50 hover:border-purple-500/50 group transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10"
                >
                  {/* Entry Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white group-hover:text-purple-300 transition-colors">
                        {entry.title}
                      </h3>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          📅 {new Date(entry.date).toLocaleDateString('en-IN', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span className="flex items-center gap-1">
                          🕐 {new Date(entry.date).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span className="text-gray-500">
                          {formatDistanceToNow(new Date(entry.date), { addSuffix: true })}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(entry)}
                        className="p-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded-lg transition-all"
                        title="Edit entry"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(entry._id)}
                        className="p-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg transition-all"
                        title="Delete entry"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  {/* Entry Content */}
                  <div className="prose prose-invert max-w-none mb-4">
                    <p className="text-gray-300 leading-relaxed whitespace-pre-wrap break-words">
                      {entry.content}
                    </p>
                  </div>

                  {/* Entry Footer Stats */}
                  <div className="flex gap-4 pt-4 border-t border-slate-700/50 text-xs text-gray-500">
                    <span>📝 {entry.content.split(/\s+/).filter(Boolean).length} words</span>
                    <span>✍️ {entry.content.length} characters</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12 mb-8 animate-fadeIn">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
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
                          : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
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
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                Next →
              </button>

              <span className="text-gray-400 text-sm ml-4">
                Page {currentPage} of {totalPages}
              </span>
            </div>
          )}

          {/* Footer Spacing */}
          <div className="mt-16"></div>
        </div>
      </div>
    </div>
  )
}
