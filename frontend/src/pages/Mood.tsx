import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { moodAPI } from '../api/mood'
import { analyticsAPI } from '../api/analytics'
import { useAuthStore } from '../store/authStore'

interface MoodEntry {
  _id?: string
  date: string
  mood: number
  notes?: string
  amount?: number
  category?: string
}

interface MoodStats {
  moodBreakdown?: Record<number, number>
  totalSpent?: number
  averagePerTransaction?: number
}

interface MoodTrend {
  _id?: string
  date: string
  mood: number
  notes?: string
  amount?: number
  category?: string
}

// Mood emoji scale
const MOOD_SCALE = [
  { level: 1, emoji: '😢', label: 'Very Bad', color: 'from-red-500 to-red-600' },
  { level: 2, emoji: '😞', label: 'Bad', color: 'from-orange-500 to-orange-600' },
  { level: 3, emoji: '😕', label: 'Poor', color: 'from-yellow-500 to-yellow-600' },
  { level: 4, emoji: '😟', label: 'Worried', color: 'from-amber-500 to-amber-600' },
  { level: 5, emoji: '😐', label: 'Neutral', color: 'from-slate-500 to-slate-600' },
  { level: 6, emoji: '🙂', label: 'Ok', color: 'from-lime-500 to-lime-600' },
  { level: 7, emoji: '😊', label: 'Good', color: 'from-green-500 to-green-600' },
  { level: 8, emoji: '😄', label: 'Great', color: 'from-emerald-500 to-emerald-600' },
  { level: 9, emoji: '😁', label: 'Very Good', color: 'from-teal-500 to-teal-600' },
  { level: 10, emoji: '🤩', label: 'Amazing', color: 'from-blue-500 to-blue-600' },
]

export default function MoodTracker() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  // Form state
  const [selectedMood, setSelectedMood] = useState(7)
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Data state
  const [moodStats, setMoodStats] = useState<MoodStats | null>(null)
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([])
  const [moodTrend, setMoodTrend] = useState<MoodTrend[]>([])
  const [loading, setLoading] = useState(true)

  // Filter state
  const [timeRange] = useState(30) // days

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadAllData()
  }, [isAuthenticated, navigate])

  const loadAllData = async () => {
    setLoading(true)
    try {
      const [statsRes, trendsRes, categoriesRes] = await Promise.all([
        moodAPI.getStats(),
        moodAPI.getTrend(timeRange),
        analyticsAPI.getCategories().catch(() => ({ categories: {} })),
      ])

      setMoodStats(statsRes)
      setMoodTrend(trendsRes || [])
      setMoodHistory(trendsRes || [])
    } catch (err) {
      console.error('Error loading mood data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddMood = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await moodAPI.addEntry(selectedMood, notes)
      setNotes('')
      setSelectedMood(7)
      await loadAllData()
    } catch (err) {
      console.error('Error adding mood entry:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Calculate average mood
  const averageMood =
    moodTrend.length > 0
      ? parseFloat((moodTrend.reduce((sum, m) => sum + m.mood, 0) / moodTrend.length).toFixed(1))
      : 0

  // Calculate weekly data
  const getWeeklyData = () => {
    const weekData = {
      Mon: { count: 0, moodSum: 0, spendSum: 0 },
      Tue: { count: 0, moodSum: 0, spendSum: 0 },
      Wed: { count: 0, moodSum: 0, spendSum: 0 },
      Thu: { count: 0, moodSum: 0, spendSum: 0 },
      Fri: { count: 0, moodSum: 0, spendSum: 0 },
      Sat: { count: 0, moodSum: 0, spendSum: 0 },
      Sun: { count: 0, moodSum: 0, spendSum: 0 },
    }

    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

    moodTrend.forEach((entry) => {
      const date = new Date(entry.date)
      const dayLabel = dayLabels[date.getDay()]
      if (weekData[dayLabel as keyof typeof weekData]) {
        weekData[dayLabel as keyof typeof weekData].count++
        weekData[dayLabel as keyof typeof weekData].moodSum += entry.mood
        weekData[dayLabel as keyof typeof weekData].spendSum += entry.amount || 0
      }
    })

    return Object.entries(weekData)
      .map(([day, data]) => ({
        day,
        avgMood: data.count > 0 ? (data.moodSum / data.count).toFixed(1) : 0,
        totalSpend: data.spendSum,
        count: data.count,
      }))
      .filter((d) => d.count > 0)
  }

  // Get insights
  const getInsights = () => {
    const insights = []

    if (moodTrend.length > 0) {
      const recentMoods = moodTrend.slice(-7)
      const recentAvg =
        recentMoods.reduce((sum, m) => sum + m.mood, 0) / recentMoods.length

      if (recentAvg >= 7) {
        insights.push({
          emoji: '✨',
          title: 'Great Mood Streak',
          message: `Your mood has been averaging ${recentAvg.toFixed(1)}/10 recently!`,
          color: 'from-blue-500 to-cyan-500',
        })
      } else if (recentAvg <= 4) {
        insights.push({
          emoji: '💙',
          title: 'Take Care',
          message:
            'Your recent mood has been lower than usual. Consider taking some time for yourself.',
          color: 'from-orange-500 to-red-500',
        })
      }

      // Mood-spending correlation
      const highMoodSpends = moodTrend.filter((m) => m.mood >= 7 && m.amount)
      const lowMoodSpends = moodTrend.filter((m) => m.mood <= 4 && m.amount)

      if (highMoodSpends.length > 0 && lowMoodSpends.length > 0) {
        const highAvgSpend =
          highMoodSpends.reduce((sum, m) => sum + (m.amount || 0), 0) /
          highMoodSpends.length
        const lowAvgSpend =
          lowMoodSpends.reduce((sum, m) => sum + (m.amount || 0), 0) /
          lowMoodSpends.length

        if (highAvgSpend > lowAvgSpend * 1.3) {
          insights.push({
            emoji: '💰',
            title: 'Mood-Spending Pattern',
            message: `You tend to spend ${((highAvgSpend / lowAvgSpend - 1) * 100).toFixed(0)}% more when happy!`,
            color: 'from-green-500 to-emerald-500',
          })
        }
      }

      // Most frequent mood
      const moodCounts: Record<number, number> = {}
      recentMoods.forEach((m) => {
        moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1
      })
      const mostFrequentMood = Object.entries(moodCounts).sort(
        ([, a], [, b]) => b - a
      )[0]
      if (mostFrequentMood) {
        const moodItem = MOOD_SCALE.find((m) => m.level === parseInt(mostFrequentMood[0]))
        if (moodItem) {
          insights.push({
            emoji: moodItem.emoji,
            title: 'Your Vibe',
            message: `${moodItem.label} has been your most frequent mood lately`,
            color: moodItem.color,
          })
        }
      }
    }

    return insights
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-5xl mb-4">😊</div>
          <p className="text-gray-600 font-medium">Loading your mood data...</p>
        </div>
      </div>
    )
  }

  const currentMoodItem = MOOD_SCALE.find((m) => m.level === selectedMood)
  const weeklyData = getWeeklyData()
  const insights = getInsights()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-purple-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gradient">😊 Mood Tracker</h1>
            <p className="text-xs text-gray-500 mt-1">Track your daily mood and discover spending patterns</p>
          </div>
          <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
            ← Back
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Add Mood Form */}
        <div className="card bg-white animate-fadeIn">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Today's Mood</h2>

          <form onSubmit={handleAddMood} className="space-y-6">
            {/* Mood Scale */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-4">
                How are you feeling? {currentMoodItem && `${currentMoodItem.emoji}`}
              </p>
              <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                {MOOD_SCALE.map((mood) => (
                  <button
                    key={mood.level}
                    type="button"
                    onClick={() => setSelectedMood(mood.level)}
                    className={`
                      p-2 rounded-lg transition-all duration-200 text-center
                      ${
                        selectedMood === mood.level
                          ? `bg-gradient-to-r ${mood.color} text-white scale-110 shadow-lg`
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }
                    `}
                    title={mood.label}
                  >
                    <div className="text-xl">{mood.emoji}</div>
                    <div className="text-xs font-semibold mt-1">{mood.level}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What's on your mind? Any particular reason for this mood?"
                className="input h-24 resize-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary w-full disabled:opacity-50"
            >
              {isSubmitting ? '📝 Recording...' : '✅ Record Mood'}
            </button>
          </form>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slideIn">
          <div className="card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <p className="text-xs font-semibold text-purple-700 uppercase">Total Entries</p>
            <p className="text-4xl font-bold text-purple-900 mt-2">{moodHistory.length}</p>
            <p className="text-xs text-purple-600 mt-1">in {timeRange} days</p>
          </div>

          <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <p className="text-xs font-semibold text-blue-700 uppercase">Average Mood</p>
            <p className="text-4xl font-bold text-blue-900 mt-2">{averageMood}/10</p>
            <p className="text-xs text-blue-600 mt-1">
              {averageMood >= 7
                ? '😊 Great'
                : averageMood >= 5
                  ? '🙂 Good'
                  : '😕 Could be better'}
            </p>
          </div>

          <div className="card bg-gradient-to-br from-pink-50 to-pink-100 border-pink-200">
            <p className="text-xs font-semibold text-pink-700 uppercase">Total Spent</p>
            <p className="text-4xl font-bold text-pink-900 mt-2">
              ₹{(moodStats?.totalSpent || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </p>
            <p className="text-xs text-pink-600 mt-1">
              Avg: ₹{(moodStats?.averagePerTransaction || 0).toLocaleString('en-IN', {
                maximumFractionDigits: 0,
              })}
            </p>
          </div>
        </div>

        {/* Insights */}
        {insights.length > 0 && (
          <div className="animate-slideIn">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">💡 Insights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.map((insight, idx) => (
                <div
                  key={idx}
                  className={`card bg-gradient-to-br ${insight.color} text-white`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-3xl">{insight.emoji}</span>
                    <div className="flex-1">
                      <h3 className="font-bold mb-1">{insight.title}</h3>
                      <p className="text-sm opacity-90">{insight.message}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weekly Trends */}
        {weeklyData.length > 0 && (
          <div className="animate-slideIn">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">📊 Weekly Trends</h2>
            <div className="card">
              <div className="space-y-6">
                {weeklyData.map((week) => {
                  const maxMood = Math.max(...weeklyData.map((w) => parseFloat(String(w.avgMood)))) || 10
                  const moodPercent = (parseFloat(String(week.avgMood)) / maxMood) * 100

                  return (
                    <div key={week.day} className="border-b border-gray-200 pb-4 last:border-b-0">
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-semibold text-gray-800 w-12">{week.day}</span>
                        <div className="text-sm text-gray-600">
                          Mood: <span className="font-bold text-purple-600">{week.avgMood}/10</span> |
                          Spent: <span className="font-bold text-pink-600">₹{week.totalSpend}</span> |
                          Entries: <span className="font-bold text-blue-600">{week.count}</span>
                        </div>
                      </div>

                      {/* Mood Bar */}
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden mb-2">
                        <div
                          className="h-full bg-gradient-to-r from-purple-400 to-purple-600 transition-all"
                          style={{ width: `${moodPercent}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Spending Correlation */}
        {moodTrend.length > 2 && (
          <div className="animate-slideIn">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">💳 Mood-Spending Correlation</h2>
            <div className="card">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Mood Distribution */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-4">Mood Distribution</h3>
                  <div className="space-y-2">
                    {MOOD_SCALE.map((mood) => {
                      const count = moodTrend.filter((m) => m.mood === mood.level).length
                      const percentage = (count / moodTrend.length) * 100

                      return (
                        <div key={mood.level}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-700">
                              {mood.emoji} {mood.label}
                            </span>
                            <span className="font-semibold text-gray-900">{count} ({percentage.toFixed(0)}%)</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full bg-gradient-to-r ${mood.color} transition-all`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Spending by Mood Category */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-4">Spending by Mood Level</h3>
                  <div className="space-y-3">
                    {[
                      { label: 'Happy Moods (7-10)', min: 7, max: 10, color: 'from-green-400 to-blue-500' },
                      { label: 'Neutral Mood (5-6)', min: 5, max: 6, color: 'from-yellow-400 to-orange-500' },
                      { label: 'Low Moods (1-4)', min: 1, max: 4, color: 'from-red-400 to-orange-500' },
                    ].map((range) => {
                      const entries = moodTrend.filter((m) => m.mood >= range.min && m.mood <= range.max)
                      const totalSpend = entries.reduce((sum, m) => sum + (m.amount || 0), 0)
                      const avgSpend = entries.length > 0 ? (totalSpend / entries.length).toFixed(0) : 0

                      return (
                        <div
                          key={range.label}
                          className={`p-3 rounded-lg bg-gradient-to-r ${range.color} text-white`}
                        >
                          <div className="font-semibold text-sm mb-1">{range.label}</div>
                          <div className="text-xs opacity-90">
                            Avg: ₹{Number(avgSpend).toLocaleString('en-IN')} | {entries.length} entries
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mood History Timeline */}
        {moodHistory.length > 0 && (
          <div className="animate-slideIn">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">📝 Mood History</h2>
            <div className="card">
              <div className="space-y-3">
                {moodHistory
                  .slice()
                  .reverse()
                  .map((entry, idx) => {
                    const moodItem = MOOD_SCALE.find((m) => m.level === entry.mood)
                    const date = new Date(entry.date)

                    return (
                      <div
                        key={idx}
                        className="border-l-4 border-purple-400 pl-4 py-3 hover:bg-gray-50 transition rounded-r-lg"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-3">
                            <span className="text-3xl">{moodItem?.emoji}</span>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {moodItem?.label} ({entry.mood}/10)
                              </p>
                              <p className="text-xs text-gray-500">
                                {date.toLocaleDateString('en-IN', {
                                  weekday: 'short',
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })}{' '}
                                at{' '}
                                {date.toLocaleTimeString('en-IN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                          </div>
                          {entry.amount && (
                            <div className="text-right">
                              <p className="font-semibold text-pink-600">
                                ₹{entry.amount.toLocaleString('en-IN')}
                              </p>
                              {entry.category && (
                                <p className="text-xs text-gray-600 capitalize">{entry.category}</p>
                              )}
                            </div>
                          )}
                        </div>
                        {entry.notes && (
                          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded mt-2 italic">
                            "{entry.notes}"
                          </p>
                        )}
                      </div>
                    )
                  })}
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {moodHistory.length === 0 && (
          <div className="card text-center py-16">
            <div className="text-6xl mb-4">🌈</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No mood entries yet</h3>
            <p className="text-gray-600 mb-6">Start tracking your mood to see patterns and insights!</p>
          </div>
        )}
      </main>
    </div>
  )
}
