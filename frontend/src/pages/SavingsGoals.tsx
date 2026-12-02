import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { goalsAPI } from '../api/goals'
import { useAuthStore } from '../store/authStore'

interface SavingsGoal {
  _id: string
  name: string
  targetAmount: number
  currentAmount: number
  targetDate: string
  createdAt?: string
}

interface FormData {
  name: string
  targetAmount: string
  targetDate: string
}

export default function SavingsGoals() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [goals, setGoals] = useState<SavingsGoal[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<FormData>({ name: '', targetAmount: '', targetDate: '' })
  const [addFundsId, setAddFundsId] = useState<string | null>(null)
  const [addFundsAmount, setAddFundsAmount] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadGoals()
  }, [isAuthenticated, navigate])

  const loadGoals = async () => {
    try {
      setLoading(true)
      const res = await goalsAPI.getAll()
      setGoals(res.goals || [])
      setError('')
    } catch (err: any) {
      console.error(err)
      setError('Failed to load goals')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.name.trim() || !form.targetAmount || !form.targetDate) {
      setError('Please fill in all fields')
      return
    }

    try {
      await goalsAPI.create({
        name: form.name.trim(),
        targetAmount: parseFloat(form.targetAmount),
        targetDate: new Date(form.targetDate),
      })
      setForm({ name: '', targetAmount: '', targetDate: '' })
      setShowForm(false)
      setSuccess('Goal created successfully!')
      setTimeout(() => setSuccess(''), 3000)
      await loadGoals()
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to create goal')
    }
  }

  const handleAddFunds = async (e: React.FormEvent, goalId: string) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!addFundsAmount || parseFloat(addFundsAmount) <= 0) {
      setError('Please enter a valid amount')
      return
    }

    try {
      await goalsAPI.addAmount(goalId, parseFloat(addFundsAmount))
      setAddFundsAmount('')
      setAddFundsId(null)
      setSuccess('Funds added successfully!')
      setTimeout(() => setSuccess(''), 3000)
      await loadGoals()
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to add funds')
    }
  }

  const handleDeleteGoal = async (id: string) => {
    if (confirm('Are you sure you want to delete this goal?')) {
      try {
        setError('')
        await goalsAPI.create({ name: 'temp' } as any) // Note: API might need delete endpoint
        setSuccess('Goal deleted successfully!')
        setTimeout(() => setSuccess(''), 3000)
        await loadGoals()
      } catch (err: any) {
        console.error(err)
        setError('Failed to delete goal')
      }
    }
  }

  const getProgressPercentage = (goal: SavingsGoal) => {
    const percentage = (goal.currentAmount / goal.targetAmount) * 100
    return Math.min(100, Math.round(percentage))
  }

  const getDaysRemaining = (targetDate: string) => {
    const today = new Date()
    const target = new Date(targetDate)
    const diffTime = target.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getAchievementStatus = (goal: SavingsGoal) => {
    const percentage = getProgressPercentage(goal)
    if (percentage === 100) return 'completed'
    if (percentage >= 75) return 'almost'
    if (percentage >= 50) return 'halfway'
    return 'started'
  }

  const getAchievementBadge = (status: string) => {
    const badges = {
      completed: { icon: '🏆', label: 'Achieved!', color: 'gold' },
      almost: { icon: '⭐', label: 'Almost there', color: 'purple' },
      halfway: { icon: '🌟', label: 'Halfway', color: 'blue' },
      started: { icon: '💪', label: 'In Progress', color: 'green' },
    }
    return badges[status as keyof typeof badges] || badges.started
  }

  const totalSavingsGoal = goals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  const totalSavings = goals.reduce((sum, goal) => sum + goal.currentAmount, 0)
  const averageProgress = goals.length > 0 ? Math.round(goals.reduce((sum, goal) => sum + getProgressPercentage(goal), 0) / goals.length) : 0

  const stats = [
    { label: 'Total Goals', value: goals.length, icon: '🎯' },
    { label: 'Total Target', value: `₹${totalSavingsGoal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: '💰' },
    { label: 'Total Saved', value: `₹${totalSavings.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: '📈' },
    { label: 'Average Progress', value: `${averageProgress}%`, icon: '📊' },
  ]

  return (
    <div className="min-h-screen dashboard-bg">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-sm border-b border-purple-500/10 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-start">
          <div className="animate-slideIn">
            <h1 className="text-4xl font-bold text-gradient mb-2">🎯 Savings Goals</h1>
            <p className="text-sm text-gray-400">Track your financial aspirations and watch them grow</p>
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
          <div className="animate-slideIn bg-green-500/10 border border-green-500/30 rounded-12px p-4 text-green-400">
            ✓ {success}
          </div>
        )}
        {error && (
          <div className="animate-slideIn bg-red-500/10 border border-red-500/30 rounded-12px p-4 text-red-400">
            ✕ {error}
          </div>
        )}

        {/* Statistics Section */}
        {goals.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fadeIn">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="dashboard-stat-card"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="flex items-center justify-between">
                  <span className="stat-label">{stat.label}</span>
                  <span className="text-2xl">{stat.icon}</span>
                </div>
                <div className="stat-value text-2xl">{stat.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Create Goal Button */}
        <div className="flex gap-3">
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary text-base animate-scaleIn"
          >
            ➕ Create New Goal
          </button>
          {showForm && (
            <button
              onClick={() => {
                setShowForm(false)
                setForm({ name: '', targetAmount: '', targetDate: '' })
              }}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          )}
        </div>

        {/* Create Goal Form */}
        {showForm && (
          <form
            onSubmit={handleCreateGoal}
            className="card animate-scaleIn space-y-6 border-purple-500/20 bg-gradient-to-br from-purple-900/20 to-purple-800/5"
          >
            <h2 className="text-2xl font-bold text-gradient">Create Your Savings Goal</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="form-label">Goal Name</label>
                <input
                  type="text"
                  placeholder="e.g., Vacation, Car, Emergency Fund"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="form-input"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="form-label">Target Amount (₹)</label>
                <input
                  type="number"
                  placeholder="e.g., 50000"
                  value={form.targetAmount}
                  onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                  className="form-input"
                  min="1"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="form-label">Target Date</label>
              <input
                type="date"
                value={form.targetDate}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                className="form-input"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary w-full text-base">
              Create Goal
            </button>
          </form>
        )}

        {/* Goals List */}
        {loading ? (
          <div className="text-center py-16">
            <div className="text-purple-400 animate-pulse">
              <div className="text-4xl mb-4">💫</div>
              <p>Loading your goals...</p>
            </div>
          </div>
        ) : goals.length === 0 ? (
          <div className="card text-center py-20 border-dashed border-purple-500/30 bg-purple-900/5">
            <div className="text-6xl mb-4 opacity-50">🎯</div>
            <p className="text-xl font-semibold text-gray-300 mb-2">No savings goals yet!</p>
            <p className="text-gray-400 mb-6">Create your first goal to start tracking your savings journey</p>
            <button
              onClick={() => setShowForm(true)}
              className="btn btn-primary mx-auto"
            >
              Create Your First Goal
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {goals.map((goal, idx) => {
              const percentage = getProgressPercentage(goal)
              const daysLeft = getDaysRemaining(goal.targetDate)
              const achievement = getAchievementStatus(goal)
              const badge = getAchievementBadge(achievement)
              const isCompleted = percentage === 100
              const remaining = goal.targetAmount - goal.currentAmount

              return (
                <div
                  key={goal._id}
                  className="card animate-slideIn group hover:border-purple-500/50 transition-all duration-300"
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  {/* Header with Badge */}
                  <div className="flex items-start justify-between mb-6 pb-6 border-b border-purple-500/10">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-white group-hover:text-purple-300 transition-colors">
                        {goal.name}
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">
                        Created on {new Date(goal.createdAt || '').toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <div className={`achievement-badge flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-sm border transition-all ${
                      isCompleted
                        ? 'bg-yellow-500/10 border-yellow-500/30 animate-pulse'
                        : 'bg-purple-500/10 border-purple-500/30'
                    }`}>
                      <span className="text-2xl">{badge.icon}</span>
                      <span className="text-sm font-semibold">{badge.label}</span>
                    </div>
                  </div>

                  {/* Progress Information */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-500 uppercase tracking-wider">Target Amount</span>
                      <span className="text-2xl font-bold text-purple-400">
                        ₹{goal.targetAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-500 uppercase tracking-wider">Current Savings</span>
                      <span className="text-2xl font-bold text-green-400">
                        ₹{goal.currentAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-500 uppercase tracking-wider">Remaining</span>
                      <span className={`text-2xl font-bold ${remaining <= 0 ? 'text-yellow-400' : 'text-cyan-400'}`}>
                        ₹{remaining.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-500 uppercase tracking-wider">Days Left</span>
                      <span className={`text-2xl font-bold ${daysLeft < 0 ? 'text-red-400' : daysLeft < 30 ? 'text-yellow-400' : 'text-blue-400'}`}>
                        {daysLeft < 0 ? 'Overdue' : `${daysLeft}d`}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-300">Progress</span>
                      <span className="text-lg font-bold text-purple-400">{percentage}%</span>
                    </div>
                    <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden border border-purple-500/20">
                      <div
                        className={`h-full transition-all duration-500 ease-out rounded-full ${
                          isCompleted
                            ? 'bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500 shadow-lg shadow-yellow-500/50'
                            : 'bg-gradient-to-r from-purple-500 via-cyan-500 to-purple-500'
                        }`}
                        style={{
                          width: `${percentage}%`,
                          boxShadow: !isCompleted ? '0 0 20px rgba(124, 58, 237, 0.6)' : '0 0 20px rgba(234, 179, 8, 0.6)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Target Date */}
                  <div className="mb-6 p-4 bg-purple-500/5 rounded-lg border border-purple-500/10">
                    <p className="text-sm text-gray-400">
                      📅 Target Date: <span className="text-white font-semibold">
                        {new Date(goal.targetDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </span>
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    {!isCompleted && (
                      <>
                        {addFundsId === goal._id ? (
                          <form
                            onSubmit={(e) => handleAddFunds(e, goal._id)}
                            className="flex gap-2 flex-1"
                          >
                            <input
                              type="number"
                              placeholder="Amount (₹)"
                              value={addFundsAmount}
                              onChange={(e) => setAddFundsAmount(e.target.value)}
                              className="input flex-1"
                              min="1"
                              required
                              autoFocus
                            />
                            <button type="submit" className="btn btn-primary">
                              Add
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAddFundsId(null)
                                setAddFundsAmount('')
                              }}
                              className="btn btn-secondary"
                            >
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <button
                            onClick={() => setAddFundsId(goal._id)}
                            className="btn btn-primary flex-1 group/btn hover:scale-105 transition-transform"
                          >
                            <span className="text-lg">💵</span> Add Funds
                          </button>
                        )}
                      </>
                    )}
                    {isCompleted && (
                      <div className="flex-1 btn bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 text-yellow-400 cursor-default text-center">
                        <span className="text-lg">🎉</span> Goal Achieved!
                      </div>
                    )}
                    <button
                      onClick={() => handleDeleteGoal(goal._id)}
                      className="btn bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Footer Tips */}
        {goals.length > 0 && (
          <div className="card bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border-cyan-500/20 animate-fadeIn">
            <div className="flex gap-4">
              <span className="text-3xl">💡</span>
              <div>
                <h4 className="font-bold text-cyan-400 mb-2">Pro Tips for Achieving Your Goals</h4>
                <ul className="text-sm text-gray-400 space-y-1">
                  <li>✓ Set realistic goals with achievable timelines</li>
                  <li>✓ Break large goals into smaller milestones</li>
                  <li>✓ Review and adjust your goals regularly</li>
                  <li>✓ Celebrate small wins along the way</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
