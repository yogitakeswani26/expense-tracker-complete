import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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

      // Calculate days avoided for each item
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
        return 'from-red-500/10 to-red-500/5 border-red-500/30 text-red-400'
      case 'medium':
        return 'from-yellow-500/10 to-yellow-500/5 border-yellow-500/30 text-yellow-400'
      case 'low':
        return 'from-green-500/10 to-green-500/5 border-green-500/30 text-green-400'
      default:
        return 'from-purple-500/10 to-purple-500/5 border-purple-500/30 text-purple-400'
    }
  }

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return '🔥 High Priority'
      case 'medium':
        return '⚡ Medium Priority'
      case 'low':
        return '💚 Low Priority'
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
    return Math.round((item.daysAvoided * item.price * 0.1))
  }

  const stats = [
    {
      label: 'Total Items in List',
      value: items.length,
      icon: '📝',
      color: 'from-blue-500/20 to-blue-600/20 border-blue-500/30',
    },
    {
      label: 'Money Not Spent',
      value: `₹${totalMoneyUrgeSaved.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      icon: '💰',
      color: 'from-green-500/20 to-green-600/20 border-green-500/30',
    },
    {
      label: 'Avg Days Avoided',
      value: items.length > 0 ? Math.round(items.reduce((sum, item) => sum + item.daysAvoided, 0) / items.length) : 0,
      icon: '📅',
      color: 'from-purple-500/20 to-purple-600/20 border-purple-500/30',
    },
    {
      label: 'Willpower Score',
      value: `${items.length > 0 ? Math.min(100, items.length * 10 + Math.round(totalMoneyUrgeSaved / 100)) : 0}%`,
      icon: '💪',
      color: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30',
    },
  ]

  const highestPriorityItem = items.filter(i => i.priority === 'high').length
  const averageDaysAvoided = items.length > 0 ? Math.round(items.reduce((sum, item) => sum + item.daysAvoided, 0) / items.length) : 0

  return (
    <div className="min-h-screen dashboard-bg">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-sm border-b border-purple-500/10 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-start">
          <div className="animate-slideIn">
            <h1 className="text-4xl font-bold text-gradient mb-2">🛍️ No-Buy List</h1>
            <p className="text-sm text-gray-400">Track wishlist items and resist the urge to buy</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn btn-secondary animate-scaleIn"
          >
            ← Back to Dashboard
          </button>
        </div>
      </header>

      <main className="dashboard-main max-w-7xl mx-auto space-y-8">
        {/* Success/Error Messages */}
        {success && (
          <div className="animate-slideIn bg-green-500/10 border border-green-500/30 rounded-12px p-4 text-green-400 flex items-center gap-3">
            <span className="text-xl">✓</span>
            {success}
          </div>
        )}
        {error && (
          <div className="animate-slideIn bg-red-500/10 border border-red-500/30 rounded-12px p-4 text-red-400 flex items-center gap-3">
            <span className="text-xl">✕</span>
            {error}
          </div>
        )}

        {/* Main Stats Section */}
        {items.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fadeIn">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className={`card border bg-gradient-to-br ${stat.color} animate-slideIn`}
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="stat-label text-sm">{stat.label}</span>
                  <span className="text-3xl">{stat.icon}</span>
                </div>
                <div className="stat-value text-2xl">{stat.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Add Item Section */}
        <div className="flex gap-3 animate-scaleIn">
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary text-base"
          >
            ➕ Add Wishlist Item
          </button>
          {showForm && (
            <button
              onClick={() => {
                setShowForm(false)
                setForm({ name: '', price: '', category: 'shopping', priority: 'medium' })
              }}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Add Item Form */}
        {showForm && (
          <form
            onSubmit={handleAddItem}
            className="card animate-scaleIn space-y-6 border-purple-500/20 bg-gradient-to-br from-purple-900/20 to-purple-800/5"
          >
            <h2 className="text-2xl font-bold text-gradient">Add Item to Your Wishlist</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <label className="form-label">Priority</label>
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

            <button type="submit" className="btn btn-primary w-full text-base">
              Add to Wishlist
            </button>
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
          <div className="card text-center py-20 border-dashed border-purple-500/30 bg-purple-900/5">
            <div className="text-6xl mb-4 opacity-50">🛍️</div>
            <p className="text-xl font-semibold text-gray-300 mb-2">No items in your wishlist yet!</p>
            <p className="text-gray-400 mb-6">Add items you want to buy but are resisting. Track how long you can say no!</p>
            <button
              onClick={() => setShowForm(true)}
              className="btn btn-primary mx-auto"
            >
              Add Your First Item
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Summary Card */}
            {highestPriorityItem > 0 && (
              <div className="card border-orange-500/20 bg-gradient-to-r from-orange-500/5 to-red-500/5 p-6 animate-fadeIn">
                <div className="flex items-center gap-4">
                  <span className="text-4xl">⚠️</span>
                  <div>
                    <h3 className="text-lg font-bold text-orange-400">High Priority Alert!</h3>
                    <p className="text-sm text-gray-400">
                      You have {highestPriorityItem} high-priority item{highestPriorityItem !== 1 ? 's' : ''} in your wishlist. These are the ones you really want - stay strong!
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item, idx) => {
                const itemSavings = calculateItemSavings(item)
                const addedDate = new Date(item.addedDate)
                const isNewItem = item.daysAvoided === 0

                return (
                  <div
                    key={item._id}
                    className="card border-purple-500/20 hover:border-purple-500/50 transition-all duration-300 overflow-hidden group animate-slideIn"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    {/* Top Section with Priority */}
                    <div className="flex items-start justify-between mb-4 pb-4 border-b border-purple-500/10">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-2">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">
                          {getCategoryEmoji(item.category)} {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                        </p>
                      </div>
                      {isNewItem && (
                        <div className="ml-2 px-2 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full text-xs text-blue-400 font-semibold whitespace-nowrap animate-pulse">
                          🆕 NEW
                        </div>
                      )}
                    </div>

                    {/* Price and Priority Badge */}
                    <div className="flex items-end justify-between gap-3 mb-4">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider">Price</p>
                        <p className="text-3xl font-bold text-green-400">
                          ₹{item.price.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </p>
                      </div>
                      <div className={`badge px-3 py-1 rounded-full text-xs font-semibold border bg-gradient-to-br ${getPriorityColor(item.priority)}`}>
                        {getPriorityLabel(item.priority)}
                      </div>
                    </div>

                    {/* Days Tracked and Savings */}
                    <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-purple-500/5 rounded-lg border border-purple-500/10">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider">Days Resisted</p>
                        <p className="text-2xl font-bold text-cyan-400">{item.daysAvoided}d</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wider">Avoided Spending</p>
                        <p className="text-2xl font-bold text-yellow-400">₹{itemSavings.toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Added Date */}
                    <div className="text-xs text-gray-400 mb-4">
                      Added on {addedDate.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => handleRemoveItem(item._id, item.name)}
                      className="w-full btn bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all group/btn"
                    >
                      🗑️ Remove from List
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Motivational Section */}
        {items.length > 0 && (
          <div className="card bg-gradient-to-br from-green-900/20 to-cyan-900/20 border-cyan-500/20 animate-fadeIn">
            <div className="flex gap-4">
              <span className="text-4xl flex-shrink-0">🏆</span>
              <div className="flex-1">
                <h4 className="font-bold text-cyan-400 mb-2">Keep Going!</h4>
                <p className="text-sm text-gray-300 mb-3">
                  You're successfully resisting {items.length} temptation{items.length !== 1 ? 's' : ''} and have avoided spending ₹{totalMoneyUrgeSaved.toLocaleString('en-IN', { maximumFractionDigits: 0 })}!
                </p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {averageDaysAvoided > 30 && <span className="px-2 py-1 bg-gold-500/20 text-gold-400 rounded">🌟 30-Day Champion</span>}
                  {items.length > 10 && <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded">📝 Wishlist Master</span>}
                  {totalMoneyUrgeSaved > 50000 && <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded">💰 Savings Expert</span>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tips Section */}
        {items.length > 0 && (
          <div className="card bg-gradient-to-br from-purple-900/20 to-blue-900/20 border-blue-500/20 animate-fadeIn">
            <div className="flex gap-4">
              <span className="text-3xl flex-shrink-0">💡</span>
              <div className="flex-1">
                <h4 className="font-bold text-blue-400 mb-2">Pro Tips to Resist Urges</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>✓ Wait 30 days before buying anything from your list</li>
                  <li>✓ Calculate how many hours of work it represents</li>
                  <li>✓ Compare with your savings goals instead</li>
                  <li>✓ Remove items once the urge fades naturally</li>
                  <li>✓ Each day resisted is a win for your financial health!</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
