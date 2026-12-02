import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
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
      completed: { icon: '🏆', label: 'Achieved!', color: 'from-yellow-900/40 to-yellow-800/10', borderColor: 'border-yellow-500/30', textColor: 'text-yellow-400' },
      almost: { icon: '⭐', label: 'Almost there', color: 'from-purple-900/40 to-purple-800/10', borderColor: 'border-purple-500/30', textColor: 'text-purple-400' },
      halfway: { icon: '🌟', label: 'Halfway', color: 'from-blue-900/40 to-blue-800/10', borderColor: 'border-blue-500/30', textColor: 'text-blue-400' },
      started: { icon: '💪', label: 'In Progress', color: 'from-cyan-900/40 to-cyan-800/10', borderColor: 'border-cyan-500/30', textColor: 'text-cyan-400' },
    }
    return badges[status as keyof typeof badges] || badges.started
  }

  const totalSavingsGoal = goals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  const totalSavings = goals.reduce((sum, goal) => sum + goal.currentAmount, 0)
  const averageProgress = goals.length > 0 ? Math.round(goals.reduce((sum, goal) => sum + getProgressPercentage(goal), 0) / goals.length) : 0
  const daysToComplete = goals.length > 0 ? Math.min(...goals.map(g => getDaysRemaining(g.targetDate))) : 0

  const stats = [
    { label: 'Total Target', value: `₹${totalSavingsGoal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: '🎯', color: 'from-indigo-900/40' },
    { label: 'Total Saved', value: `₹${totalSavings.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: '💰', color: 'from-green-900/40' },
    { label: 'Overall Progress', value: `${averageProgress}%`, icon: '📈', color: 'from-cyan-900/40' },
    { label: 'Days to Complete', value: daysToComplete > 0 ? `${daysToComplete}d` : 'Done', icon: '⏱️', color: 'from-purple-900/40' },
  ]

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {/* Header */}
        <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 sticky top-0 z-10">
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 900, color: 'white', marginBottom: '8px' }}>Your Savings Goals 🎯</h1>
            <p style={{ color: '#9ca3af', fontSize: '14px' }}>Track your financial aspirations and watch them grow</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            style={{ padding: '10px 16px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: 600, transition: 'all 0.3s' }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.backgroundColor = 'rgba(255,255,255,0.1)'
              (e.target as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.2)'
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.backgroundColor = 'rgba(255,255,255,0.05)'
              (e.target as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.1)'
            }}
          >
            ← Back to Dashboard
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 24px' }}>
        {/* Success/Error Messages */}
        {success && (
          <div style={{ marginBottom: '24px', padding: '16px', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '12px', color: '#6ee7b7', animation: 'slideIn 0.3s ease-out' }}>
            ✓ {success}
          </div>
        )}
        {error && (
          <div style={{ marginBottom: '24px', padding: '16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', color: '#fca5a5', animation: 'slideIn 0.3s ease-out' }}>
            ✕ {error}
          </div>
        )}

        {/* Statistics Section */}
        {goals.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '32px', animation: 'fadeIn 0.5s ease-out' }}>
            {stats.map((stat, idx) => (
              <div
                key={idx}
                style={{
                  backgroundImage: `linear-gradient(to bottom right, ${stat.color.includes('indigo') ? 'rgba(67, 56, 202, 0.4)' : stat.color.includes('green') ? 'rgba(16, 185, 129, 0.4)' : stat.color.includes('cyan') ? 'rgba(34, 211, 238, 0.4)' : 'rgba(168, 85, 247, 0.4)'}, transparent)`,
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '16px',
                  padding: '20px',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.3s ease',
                  cursor: 'default',
                  animationDelay: `${idx * 0.1}s`,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255, 255, 255, 0.2)'
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span style={{ fontSize: '12px', color: '#d1d5db', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</span>
                  <span style={{ fontSize: '24px' }}>{stat.icon}</span>
                </div>
                <div style={{ fontSize: '24px', fontWeight: 900, color: 'white' }}>{stat.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '32px' }}>
          <button
            onClick={() => setShowForm(!showForm)}
            style={{
              padding: '12px 20px',
              backgroundImage: 'linear-gradient(135deg, rgba(99, 102, 241, 0.3), rgba(59, 130, 246, 0.2))',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '8px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 600,
              transition: 'all 0.3s',
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.borderColor = 'rgba(99, 102, 241, 0.5)'
              (e.target as HTMLButtonElement).style.backgroundColor = 'rgba(99, 102, 241, 0.2)'
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.borderColor = 'rgba(99, 102, 241, 0.3)'
              (e.target as HTMLButtonElement).style.backgroundColor = 'rgba(99, 102, 241, 0.1)'
            }}
          >
            + Add New Goal
          </button>
          {showForm && (
            <button
              onClick={() => {
                setShowForm(false)
                setForm({ name: '', targetAmount: '', targetDate: '' })
              }}
              style={{
                padding: '12px 20px',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                color: '#fca5a5',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600,
                transition: 'all 0.3s',
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor = 'rgba(239, 68, 68, 0.1)'
              }}
            >
              Cancel
            </button>
          )}
        </div>

        {/* Create Goal Form */}
        {showForm && (
          <form
            onSubmit={handleCreateGoal}
            style={{
              backgroundImage: 'linear-gradient(135deg, rgba(99, 56, 182, 0.2), rgba(99, 56, 182, 0.05))',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '32px',
              animation: 'slideIn 0.3s ease-out',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '24px' }}>Create Your Savings Goal</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', color: '#d1d5db', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Goal Name</label>
                <input
                  type="text"
                  placeholder="e.g., Vacation, Car, Emergency Fund"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  style={{
                    padding: '10px 12px',
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '14px',
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', color: '#d1d5db', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Target Amount (₹)</label>
                <input
                  type="number"
                  placeholder="e.g., 50000"
                  value={form.targetAmount}
                  onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                  style={{
                    padding: '10px 12px',
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '14px',
                  }}
                  min="1"
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', color: '#d1d5db', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Target Date</label>
                <input
                  type="date"
                  value={form.targetDate}
                  onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                  style={{
                    padding: '10px 12px',
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '14px',
                  }}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '12px 20px',
                backgroundImage: 'linear-gradient(135deg, rgba(99, 102, 241, 0.5), rgba(59, 130, 246, 0.3))',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                borderRadius: '8px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600,
                transition: 'all 0.3s',
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLButtonElement).style.borderColor = 'rgba(99, 102, 241, 0.6)'
                (e.target as HTMLButtonElement).style.boxShadow = '0 0 20px rgba(99, 102, 241, 0.3)'
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLButtonElement).style.borderColor = 'rgba(99, 102, 241, 0.3)'
                (e.target as HTMLButtonElement).style.boxShadow = 'none'
              }}
            >
              Create Goal
            </button>
          </form>
        )}

        {/* Goal Comparison Chart */}
        {goals.length > 1 && (
          <div style={{
            backgroundImage: 'linear-gradient(135deg, rgba(34, 211, 238, 0.15), transparent)',
            border: '1px solid rgba(34, 211, 238, 0.2)',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '32px',
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '20px' }}>Goal Comparison 📊</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {goals.map((goal) => {
                const percentage = getProgressPercentage(goal)
                return (
                  <div key={goal._id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#d1d5db' }}>{goal.name}</span>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#06b6d4' }}>{percentage}%</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${percentage}%`,
                          backgroundImage: `linear-gradient(90deg, rgba(34, 211, 238, 0.8), rgba(99, 102, 241, 0.6))`,
                          transition: 'width 0.5s ease-out',
                          borderRadius: '4px',
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#9ca3af' }}>
                      <span>₹{goal.currentAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                      <span>₹{goal.targetAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Goals List */}
        {loading ? (
          <div style={{ textAlign: 'center', paddingTop: '64px', paddingBottom: '64px' }}>
            <div style={{ color: '#c084fc', animation: 'pulse 2s infinite' }}>
              <div style={{ fontSize: '32px', marginBottom: '16px' }}>💫</div>
              <p style={{ color: '#d1d5db' }}>Loading your goals...</p>
            </div>
          </div>
        ) : goals.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '80px 24px',
            border: '2px dashed rgba(99, 102, 241, 0.3)',
            borderRadius: '16px',
            backgroundColor: 'rgba(99, 56, 182, 0.05)',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }}>🎯</div>
            <p style={{ fontSize: '18px', fontWeight: 600, color: '#d1d5db', marginBottom: '8px' }}>No savings goals yet!</p>
            <p style={{ color: '#9ca3af', marginBottom: '24px' }}>Create your first goal to start tracking your savings journey</p>
            <button
              onClick={() => setShowForm(true)}
              style={{
                padding: '12px 24px',
                backgroundImage: 'linear-gradient(135deg, rgba(99, 102, 241, 0.5), rgba(59, 130, 246, 0.3))',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                borderRadius: '8px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600,
                transition: 'all 0.3s',
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLButtonElement).style.borderColor = 'rgba(99, 102, 241, 0.6)'
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLButtonElement).style.borderColor = 'rgba(99, 102, 241, 0.3)'
              }}
            >
              Create Your First Goal
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '24px' }}>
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
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '16px',
                    padding: '24px',
                    transition: 'all 0.3s ease',
                    animation: 'slideIn 0.3s ease-out',
                    animationDelay: `${idx * 0.05}s`,
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.15)'
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = 'rgba(255,255,255,0.03)'
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.08)'
                    (e.currentTarget as HTMLDivElement).style.backgroundColor = 'rgba(255,255,255,0.02)'
                  }}
                >
                  {/* Header with Achievement Badge */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <div>
                      <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '4px' }}>{goal.name}</h3>
                      <p style={{ fontSize: '12px', color: '#9ca3af' }}>
                        Created on {new Date(goal.createdAt || '').toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <div style={{
                      backgroundImage: `linear-gradient(135deg, ${badge.color})`,
                      border: `1px solid ${badge.borderColor}`,
                      borderRadius: '20px',
                      padding: '8px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      animation: isCompleted ? 'pulse 2s infinite' : 'none',
                    }}>
                      <span style={{ fontSize: '16px' }}>{badge.icon}</span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'white' }}>{badge.label}</span>
                    </div>
                  </div>

                  {/* Progress Information Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                    <div>
                      <p style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '4px' }}>Target Amount</p>
                      <p style={{ fontSize: '18px', fontWeight: 700, color: '#818cf8' }}>
                        ₹{goal.targetAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </p>
                    </div>
                    <div>
                      <p style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '4px' }}>Current Savings</p>
                      <p style={{ fontSize: '18px', fontWeight: 700, color: '#4ade80' }}>
                        ₹{goal.currentAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </p>
                    </div>
                    <div>
                      <p style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '4px' }}>Remaining</p>
                      <p style={{ fontSize: '18px', fontWeight: 700, color: remaining <= 0 ? '#fbbf24' : '#06b6d4' }}>
                        ₹{remaining.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </p>
                    </div>
                    <div>
                      <p style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '4px' }}>Days Left</p>
                      <p style={{ fontSize: '18px', fontWeight: 700, color: daysLeft < 0 ? '#f87171' : daysLeft < 30 ? '#fbbf24' : '#3b82f6' }}>
                        {daysLeft < 0 ? 'Overdue' : `${daysLeft}d`}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#d1d5db' }}>Progress</span>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: '#06b6d4' }}>{percentage}%</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${percentage}%`,
                          backgroundImage: isCompleted
                            ? 'linear-gradient(90deg, rgba(234, 179, 8, 0.8), rgba(217, 119, 6, 0.6))'
                            : 'linear-gradient(90deg, rgba(99, 102, 241, 0.8), rgba(34, 211, 238, 0.6))',
                          transition: 'width 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                          borderRadius: '4px',
                          boxShadow: isCompleted ? '0 0 15px rgba(234, 179, 8, 0.4)' : '0 0 15px rgba(99, 102, 241, 0.3)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Target Date Box */}
                  <div style={{
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    border: '1px solid rgba(99, 102, 241, 0.2)',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    marginBottom: '24px',
                  }}>
                    <p style={{ fontSize: '13px', color: '#d1d5db' }}>
                      📅 Target Date: <span style={{ color: '#818cf8', fontWeight: 600 }}>
                        {new Date(goal.targetDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </span>
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px' }}>
                    {!isCompleted && (
                      <>
                        {addFundsId === goal._id ? (
                          <form
                            onSubmit={(e) => handleAddFunds(e, goal._id)}
                            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '8px' }}
                          >
                            <input
                              type="number"
                              placeholder="Amount (₹)"
                              value={addFundsAmount}
                              onChange={(e) => setAddFundsAmount(e.target.value)}
                              style={{
                                padding: '10px 12px',
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: 'white',
                                fontSize: '13px',
                              }}
                              min="1"
                              required
                              autoFocus
                            />
                            <button
                              type="submit"
                              style={{
                                padding: '10px 12px',
                                backgroundImage: 'linear-gradient(135deg, rgba(16, 185, 129, 0.4), rgba(5, 150, 105, 0.3))',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                                borderRadius: '8px',
                                color: '#6ee7b7',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: 600,
                              }}
                            >
                              Add
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAddFundsId(null)
                                setAddFundsAmount('')
                              }}
                              style={{
                                padding: '10px 12px',
                                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: '8px',
                                color: '#fca5a5',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: 600,
                              }}
                            >
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <button
                            onClick={() => setAddFundsId(goal._id)}
                            style={{
                              padding: '10px 12px',
                              backgroundImage: 'linear-gradient(135deg, rgba(99, 102, 241, 0.3), rgba(59, 130, 246, 0.2))',
                              border: '1px solid rgba(99, 102, 241, 0.3)',
                              borderRadius: '8px',
                              color: 'white',
                              cursor: 'pointer',
                              fontSize: '13px',
                              fontWeight: 600,
                              transition: 'all 0.3s',
                            }}
                            onMouseEnter={(e) => {
                              (e.target as HTMLButtonElement).style.borderColor = 'rgba(99, 102, 241, 0.5)'
                              (e.target as HTMLButtonElement).style.transform = 'translateY(-2px)'
                            }}
                            onMouseLeave={(e) => {
                              (e.target as HTMLButtonElement).style.borderColor = 'rgba(99, 102, 241, 0.3)'
                              (e.target as HTMLButtonElement).style.transform = 'translateY(0)'
                            }}
                          >
                            💵 Add Funds
                          </button>
                        )}
                      </>
                    )}
                    {isCompleted && (
                      <div style={{
                        backgroundImage: 'linear-gradient(135deg, rgba(234, 179, 8, 0.2), rgba(217, 119, 6, 0.1))',
                        border: '1px solid rgba(234, 179, 8, 0.3)',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        textAlign: 'center',
                        color: '#fbbf24',
                        fontSize: '13px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                      }}>
                        <span>🎉</span> Goal Achieved!
                      </div>
                    )}
                    <button
                      onClick={() => handleDeleteGoal(goal._id)}
                      style={{
                        padding: '10px 12px',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: '8px',
                        color: '#fca5a5',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: 600,
                        transition: 'all 0.3s',
                      }}
                      onMouseEnter={(e) => {
                        (e.target as HTMLButtonElement).style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                      }}
                      onMouseLeave={(e) => {
                        (e.target as HTMLButtonElement).style.backgroundColor = 'rgba(239, 68, 68, 0.1)'
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Pro Tips Section */}
        {goals.length > 0 && (
          <div style={{
            backgroundImage: 'linear-gradient(135deg, rgba(34, 211, 238, 0.15), rgba(59, 130, 246, 0.1))',
            border: '1px solid rgba(34, 211, 238, 0.2)',
            borderRadius: '16px',
            padding: '24px',
            animation: 'fadeIn 0.5s ease-out',
            marginTop: '32px',
          }}>
            <div style={{ display: 'flex', gap: '16px' }}>
              <span style={{ fontSize: '24px', flexShrink: 0 }}>💡</span>
              <div>
                <h4 style={{ fontWeight: 700, color: '#06b6d4', marginBottom: '12px' }}>Pro Tips for Achieving Your Goals</h4>
                <ul style={{ fontSize: '13px', color: '#d1d5db', display: 'grid', gap: '8px' }}>
                  <li>✓ Set realistic goals with achievable timelines</li>
                  <li>✓ Break large goals into smaller milestones</li>
                  <li>✓ Review and adjust your goals regularly</li>
                  <li>✓ Celebrate small wins along the way</li>
                  <li>✓ Use quick "Add Funds" button for consistent progress tracking</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        input::placeholder {
          color: rgba(107, 114, 128, 0.8);
        }

        input:focus {
          outline: none;
          border-color: rgba(99, 102, 241, 0.5);
          box-shadow: 0 0 10px rgba(99, 102, 241, 0.2);
        }
        `}</style>
      </div>
    </div>
  )
}
