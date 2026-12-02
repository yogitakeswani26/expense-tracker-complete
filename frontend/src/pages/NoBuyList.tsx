import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { nobuyAPI } from '../api/nobuy'
import { useAuthStore } from '../store/authStore'

interface NoBuyItem {
  _id: string
  name: string
  price: number
  category: string
  priority: 'low' | 'medium' | 'high'
  daysAvoided: number
  addedDate: string
}

interface FormData {
  name: string
  price: string
  category: string
  priority: 'low' | 'medium' | 'high'
}

export default function NoBuyList() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [items, setItems] = useState<NoBuyItem[]>([])
  const [totalMoneyUrgeSaved, setTotalMoneyUrgeSaved] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<FormData>({ name: '', price: '', category: 'shopping', priority: 'medium' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadItems()
  }, [isAuthenticated, navigate])

  const loadItems = async () => {
    try {
      setLoading(true)
      const res = await nobuyAPI.getAll()
      const fetchedItems = res.items || []

      const itemsWithDaysCalculated = fetchedItems.map((item: any) => {
        const addedDate = new Date(item.addedDate)
        const today = new Date()
        const daysAvoided = Math.floor((today.getTime() - addedDate.getTime()) / (1000 * 60 * 60 * 24))
        return { ...item, daysAvoided: Math.max(0, daysAvoided) }
      })

      setItems(itemsWithDaysCalculated)
      setTotalMoneyUrgeSaved(res.moneySaved || 0)
      setError('')
    } catch (err: any) {
      console.error(err)
      setError('Failed to load wishlist items')
    } finally {
      setLoading(false)
    }
  }

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.name.trim() || !form.price) {
      setError('Please fill in all required fields')
      return
    }

    if (parseFloat(form.price) <= 0) {
      setError('Price must be greater than 0')
      return
    }

    try {
      await nobuyAPI.add(form.name.trim(), parseFloat(form.price), form.category, form.priority)
      setForm({ name: '', price: '', category: 'shopping', priority: 'medium' })
      setShowForm(false)
      setSuccess('Wishlist item added! Great self-control!')
      setTimeout(() => setSuccess(''), 3000)
      await loadItems()
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to add item')
    }
  }

  const handleRemoveItem = async (id: string, name: string) => {
    if (confirm(`Remove "${name}" from your No-Buy List?`)) {
      try {
        setError('')
        await nobuyAPI.remove(id)
        setSuccess(`Removed "${name}" from your list`)
        setTimeout(() => setSuccess(''), 3000)
        await loadItems()
      } catch (err: any) {
        console.error(err)
        setError('Failed to remove item')
      }
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#ef4444'
      case 'medium':
        return '#f59e0b'
      case 'low':
        return '#10b981'
      default:
        return '#7c3aed'
    }
  }

  const getPriorityBgColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'rgba(239, 68, 68, 0.1)'
      case 'medium':
        return 'rgba(245, 158, 11, 0.1)'
      case 'low':
        return 'rgba(16, 185, 129, 0.1)'
      default:
        return 'rgba(124, 58, 237, 0.1)'
    }
  }

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return '🔥 High'
      case 'medium':
        return '⚡ Medium'
      case 'low':
        return '💚 Low'
      default:
        return priority
    }
  }

  const getCategoryEmoji = (category: string) => {
    const emojis: Record<string, string> = {
      shopping: '🛍️',
      electronics: '📱',
      clothing: '👗',
      food: '🍔',
      travel: '✈️',
      entertainment: '🎮',
      books: '📚',
      fitness: '💪',
      home: '🏠',
      beauty: '💄',
      other: '📦',
    }
    return emojis[category] || '📦'
  }

  const calculateItemSavings = (item: NoBuyItem) => {
    return Math.round(item.daysAvoided * item.price * 0.1)
  }

  const calculateProgressPercentage = (item: NoBuyItem) => {
    const minDaysForFull = 90
    return Math.min(100, (item.daysAvoided / minDaysForFull) * 100)
  }

  const getTotalValue = () => items.reduce((sum, item) => sum + item.price, 0)
  const getAverageDaysAvoided = () =>
    items.length > 0 ? Math.round(items.reduce((sum, item) => sum + item.daysAvoided, 0) / items.length) : 0
  const getWillpowerScore = () =>
    items.length > 0 ? Math.min(100, Math.round(items.length * 8 + totalMoneyUrgeSaved / 500)) : 0
  const getHighPriorityCount = () => items.filter(i => i.priority === 'high').length
  const getMediumPriorityCount = () => items.filter(i => i.priority === 'medium').length

  const stats = [
    {
      icon: '📝',
      label: 'Total Items',
      value: items.length,
      trend: '+2',
      color: 'from-indigo-900/40 to-indigo-800/10 border-indigo-500/30',
    },
    {
      icon: '💰',
      label: 'Total Value',
      value: `₹${getTotalValue().toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      trend: 'at risk',
      color: 'from-purple-900/40 to-purple-800/10 border-purple-500/30',
    },
    {
      icon: '📅',
      label: 'Days Resisted',
      value: getAverageDaysAvoided(),
      trend: '+5d avg',
      color: 'from-cyan-900/40 to-cyan-800/10 border-cyan-500/30',
    },
    {
      icon: '💎',
      label: 'Money Saved',
      value: `₹${totalMoneyUrgeSaved.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      trend: '+18%',
      color: 'from-green-900/40 to-green-800/10 border-green-500/30',
    },
    {
      icon: '💪',
      label: 'Willpower Score',
      value: `${getWillpowerScore()}%`,
      trend: 'strong',
      color: 'from-yellow-900/40 to-yellow-800/10 border-yellow-500/30',
    },
  ]

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a' }}>
      {/* Sidebar spacing - matches Dashboard layout */}
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1400px' }}>

          {/* Header */}
          <div className="flex justify-between items-center mb-8 animate-slideIn">
            <div>
              <h1 className="text-4xl font-black text-white">No-Buy Wishlist 🛍️</h1>
              <p className="text-gray-400 mt-1">Track items you want but are resisting to buy</p>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="btn btn-secondary"
            >
              ← Back to Dashboard
            </button>
          </div>

          {/* Alerts */}
          {success && (
            <div className="mb-6 animate-slideIn bg-green-500/10 border border-green-500/30 rounded-2xl p-4 text-green-400 flex items-center gap-3">
              <span className="text-xl">✓</span>
              <span className="font-semibold">{success}</span>
            </div>
          )}
          {error && (
            <div className="mb-6 animate-slideIn bg-red-500/10 border border-red-500/30 rounded-2xl p-4 text-red-400 flex items-center gap-3">
              <span className="text-xl">✕</span>
              <span className="font-semibold">{error}</span>
            </div>
          )}

          {/* Overview Stats - 5 columns like Dashboard */}
          {items.length > 0 && (
            <div className="grid grid-cols-5 gap-4 mb-8 animate-fadeIn">
              {stats.map((stat, i) => (
                <div
                  key={i}
                  className={`bg-gradient-to-br ${stat.color} border border-white/10 rounded-2xl p-5 backdrop-blur-sm hover:border-white/20 transition-all`}
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-3xl">{stat.icon}</span>
                    <span className="text-xs font-bold text-green-300 bg-green-900/30 px-2 py-1 rounded">{stat.trend}</span>
                  </div>
                  <p className="text-gray-400 text-xs font-semibold mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-black text-white">
                    {typeof stat.value === 'number' ? stat.value : stat.value}
                  </h3>
                </div>
              ))}
            </div>
          )}

          {/* Quick Actions Section */}
          <div className="grid grid-cols-2 gap-5 mb-8">
            {/* Add Item Card */}
            <div
              className="bg-gradient-to-br from-purple-900/40 to-purple-800/10 border border-purple-500/30 rounded-2xl p-5 cursor-pointer hover:border-purple-400/50 transition-all"
              onClick={() => setShowForm(!showForm)}
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">➕</div>
                <div>
                  <h3 className="text-white font-bold">Add Wishlist Item</h3>
                  <p className="text-xs text-gray-400">Track items you're resisting</p>
                </div>
              </div>
            </div>

            {/* Summary Card */}
            <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/10 border border-indigo-500/30 rounded-2xl p-5">
              <div className="flex items-center gap-4">
                <div className="text-4xl">🎯</div>
                <div>
                  <h3 className="text-white font-bold">Total at Risk</h3>
                  <p className="text-cyan-300 font-black text-lg">₹{getTotalValue().toLocaleString('en-IN')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Add Item Form */}
          {showForm && (
            <form
              onSubmit={handleAddItem}
              className="bg-gradient-to-br from-purple-900/30 to-purple-800/5 border border-purple-500/20 rounded-2xl p-6 mb-8 animate-scaleIn"
            >
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <span>✨</span> Add Item to Your Wishlist
              </h2>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col gap-2">
                  <label className="form-label">Item Name *</label>
                  <input
                    type="text"
                    placeholder="e.g., iPhone 15 Pro"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="form-input"
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="form-label">Price (₹) *</label>
                  <input
                    type="number"
                    placeholder="e.g., 79999"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="form-input"
                    min="1"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex flex-col gap-2">
                  <label className="form-label">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="form-input"
                  >
                    <option value="shopping">🛍️ Shopping</option>
                    <option value="electronics">📱 Electronics</option>
                    <option value="clothing">👗 Clothing</option>
                    <option value="food">🍔 Food & Dining</option>
                    <option value="travel">✈️ Travel</option>
                    <option value="entertainment">🎮 Entertainment</option>
                    <option value="books">📚 Books</option>
                    <option value="fitness">💪 Fitness</option>
                    <option value="home">🏠 Home</option>
                    <option value="beauty">💄 Beauty</option>
                    <option value="other">📦 Other</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="form-label">Priority Level</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as FormData['priority'] })}
                    className="form-input"
                  >
                    <option value="low">💚 Low - Can easily skip</option>
                    <option value="medium">⚡ Medium - Nice to have</option>
                    <option value="high">🔥 High - Really want it</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary flex-1">
                  Add to Wishlist
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setForm({ name: '', price: '', category: 'shopping', priority: 'medium' })
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Items List */}
          {loading ? (
            <div className="text-center py-16">
              <div className="text-purple-400 animate-pulse">
                <div className="text-4xl mb-4">💫</div>
                <p>Loading your wishlist...</p>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="bg-gradient-to-br from-purple-900/20 to-purple-800/5 border border-dashed border-purple-500/30 rounded-2xl p-20 text-center">
              <div className="text-6xl mb-4">🛍️</div>
              <p className="text-xl font-semibold text-gray-300 mb-2">No items in your wishlist yet!</p>
              <p className="text-gray-400 mb-6">Start by adding items you want to buy but are resisting. Track how long you can resist!</p>
              <button
                onClick={() => setShowForm(true)}
                className="btn btn-primary mx-auto"
              >
                Add Your First Item
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Priority Alert */}
              {getHighPriorityCount() > 0 && (
                <div className="bg-gradient-to-br from-red-900/30 to-orange-900/30 border border-orange-500/30 rounded-2xl p-5 animate-fadeIn flex items-start gap-4">
                  <span className="text-3xl flex-shrink-0">🚨</span>
                  <div>
                    <h3 className="text-orange-300 font-bold mb-1">High Priority Alert!</h3>
                    <p className="text-sm text-gray-300">
                      You have <span className="font-bold text-orange-300">{getHighPriorityCount()} high-priority item{getHighPriorityCount() !== 1 ? 's' : ''}</span> worth <span className="font-bold">₹{items.filter(i => i.priority === 'high').reduce((sum, item) => sum + item.price, 0).toLocaleString('en-IN')}</span>. Stay strong!
                    </p>
                  </div>
                </div>
              )}

              {/* Items Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map((item, idx) => {
                  const itemSavings = calculateItemSavings(item)
                  const progressPct = calculateProgressPercentage(item)
                  const addedDate = new Date(item.addedDate)
                  const isNewItem = item.daysAvoided === 0

                  return (
                    <div
                      key={item._id}
                      className="bg-gradient-to-br from-slate-900/40 to-slate-800/10 border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all animate-slideIn"
                      style={{ animationDelay: `${idx * 0.05}s` }}
                    >
                      {/* Header with Badge */}
                      <div className="flex items-start justify-between mb-4 pb-4 border-b border-white/5">
                        <div className="flex-1">
                          <h3 className="text-white font-bold text-lg line-clamp-2 mb-1">{item.name}</h3>
                          <p className="text-xs text-gray-400">
                            {getCategoryEmoji(item.category)} {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                          </p>
                        </div>
                        <div
                          className="ml-2 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap border flex items-center gap-1"
                          style={{
                            backgroundColor: getPriorityBgColor(item.priority),
                            color: getPriorityColor(item.priority),
                            borderColor: getPriorityColor(item.priority) + '40',
                          }}
                        >
                          {getPriorityLabel(item.priority)}
                        </div>
                      </div>

                      {/* Price */}
                      <div className="mb-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Price</p>
                        <p className="text-2xl font-black text-cyan-400">₹{item.price.toLocaleString('en-IN')}</p>
                      </div>

                      {/* Progress Section */}
                      <div className="mb-4 space-y-2">
                        <div className="flex justify-between items-center">
                          <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Resistance Progress</p>
                          <span className="text-xs font-bold text-purple-400">{Math.round(progressPct)}%</span>
                        </div>
                        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
                          <div
                            style={{
                              width: `${progressPct}%`,
                              background: 'linear-gradient(90deg, #7c3aed, #06b6d4)',
                              transition: 'width 0.5s ease',
                            }}
                            className="h-full"
                          />
                        </div>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="bg-white/5 rounded-lg p-3 border border-white/5">
                          <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Days Avoided</p>
                          <p className="text-xl font-black text-green-400 mt-1">{item.daysAvoided}d</p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-3 border border-white/5">
                          <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Amount Saved</p>
                          <p className="text-xl font-black text-yellow-400 mt-1">₹{itemSavings.toLocaleString()}</p>
                        </div>
                      </div>

                      {/* Added Date */}
                      <div className="text-xs text-gray-500 mb-4">
                        Added {addedDate.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                        {isNewItem && <span className="ml-2 text-blue-400 font-bold">🆕 NEW</span>}
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => handleRemoveItem(item._id, item.name)}
                        className="w-full px-3 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 rounded-lg transition-all font-semibold text-sm"
                      >
                        🗑️ Remove from List
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Achievement Section */}
          {items.length > 0 && (
            <div className="mt-8 grid grid-cols-2 gap-5">
              {/* Achievements Card */}
              <div className="bg-gradient-to-br from-green-900/30 to-cyan-900/30 border border-cyan-500/30 rounded-2xl p-5 animate-fadeIn">
                <div className="flex gap-4">
                  <span className="text-4xl flex-shrink-0">🏆</span>
                  <div className="flex-1">
                    <h4 className="font-bold text-cyan-300 mb-2">Your Achievements</h4>
                    <div className="space-y-2">
                      {getAverageDaysAvoided() >= 7 && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-lg">7️⃣</span>
                          <span className="text-gray-300">Week Warrior - 7+ days resisted</span>
                        </div>
                      )}
                      {getAverageDaysAvoided() >= 30 && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-lg">3️⃣0️⃣</span>
                          <span className="text-green-300 font-bold">30-Day Champion</span>
                        </div>
                      )}
                      {items.length >= 10 && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-lg">📝</span>
                          <span className="text-gray-300">Wishlist Master - 10+ items tracked</span>
                        </div>
                      )}
                      {totalMoneyUrgeSaved > 10000 && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-lg">💰</span>
                          <span className="text-yellow-300 font-bold">Savings Expert - ₹{totalMoneyUrgeSaved.toLocaleString()} saved</span>
                        </div>
                      )}
                      {items.length === 0 && (
                        <p className="text-xs text-gray-400">Add items to unlock achievements!</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tips Card */}
              <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 border border-blue-500/30 rounded-2xl p-5 animate-fadeIn">
                <div className="flex gap-4">
                  <span className="text-3xl flex-shrink-0">💡</span>
                  <div className="flex-1">
                    <h4 className="font-bold text-blue-300 mb-2">Pro Tips</h4>
                    <ul className="text-xs text-gray-400 space-y-1">
                      <li>✓ Wait 30 days before buying</li>
                      <li>✓ Calculate hours of work needed</li>
                      <li>✓ Compare with savings goals</li>
                      <li>✓ Remove when urge fades</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
