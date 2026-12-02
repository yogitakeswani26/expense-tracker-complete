import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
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
  const { isAuthenticated, user } = useAuthStore()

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

  // Calculate happy days percentage
  const happyDaysPercent = moodTrend.length > 0
    ? Math.round((moodTrend.filter(m => m.mood >= 7).length / moodTrend.length) * 100)
    : 0

  // Calculate mood score (normalized)
  const moodScore = moodTrend.length > 0 ? (averageMood / 10 * 100).toFixed(0) : 0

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
      <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f0f1e' }}>
        <Sidebar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  const fname = user?.name?.split(' ')[0] || 'User'
  const currentMoodItem = MOOD_SCALE.find((m) => m.level === selectedMood)
  const weeklyData = getWeeklyData()
  const insights = getInsights()

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1400px' }}>

          {/* Header with Greeting */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-black text-white">😊 Mood & Spending Tracker</h1>
              <p className="text-gray-400 mt-1">Track your emotional wellness and financial patterns</p>
            </div>
            <button onClick={() => navigate('/dashboard')} className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white hover:bg-white/20 transition">
              ← Back to Dashboard
            </button>
          </div>

          {/* Overview Cards - 4 metrics */}
          <div className="grid grid-cols-4 gap-4 mb-8 animate-fadeIn">
            {[
              { icon: '🧠', label: 'Average Mood', value: averageMood, trend: '/10', color: 'from-purple-900/50' },
              { icon: '📊', label: 'Total Entries', value: moodHistory.length, trend: `in ${timeRange}d`, color: 'from-blue-900/50' },
              { icon: '😊', label: 'Happy Days', value: happyDaysPercent, trend: '%', color: 'from-green-900/50', isPercent: true },
              { icon: '⭐', label: 'Mood Score', value: moodScore, trend: '%', color: 'from-cyan-900/50', isPercent: true },
            ].map((card, i) => (
              <div key={i} className={`bg-gradient-to-br ${card.color} to-transparent border border-white/10 rounded-2xl p-5 backdrop-blur-sm hover:border-white/20 transition-all`}>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-3xl">{card.icon}</span>
                  <span className="text-xs font-bold text-green-300 bg-green-900/30 px-2 py-1 rounded">{card.trend}</span>
                </div>
                <p className="text-gray-400 text-xs font-semibold mb-1">{card.label}</p>
                <h3 className="text-2xl font-black text-white">
                  {typeof card.value === 'number' ? Math.round(card.value) : card.value}
                </h3>
              </div>
            ))}
          </div>

          {/* Add Mood Form Card */}
          <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/10 border border-indigo-500/30 rounded-2xl p-6 mb-8 animate-slideIn">
            <h2 className="text-white font-bold mb-4 flex items-center gap-2">📝 How are you feeling?</h2>

            <form onSubmit={handleAddMood} className="space-y-5">
              {/* Mood Scale */}
              <div>
                <p className="text-sm font-semibold text-gray-300 mb-4">
                  Select your mood level {currentMoodItem && `${currentMoodItem.emoji}`}
                </p>
                <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                  {MOOD_SCALE.map((mood) => (
                    <button
                      key={mood.level}
                      type="button"
                      onClick={() => setSelectedMood(mood.level)}
                      className={`
                        p-2 rounded-lg transition-all duration-200 text-center border
                        ${
                          selectedMood === mood.level
                            ? `bg-gradient-to-r ${mood.color} text-white scale-110 shadow-lg border-white/50`
                            : 'bg-white/5 text-gray-300 hover:bg-white/10 border-white/10'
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
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="What's on your mind? Any triggers or reasons?"
                  className="w-full h-20 resize-none bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 p-3 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold rounded-lg transition-all disabled:opacity-50"
              >
                {isSubmitting ? '📝 Recording...' : '✅ Record Mood Entry'}
              </button>
            </form>
          </div>

          {/* Insights Section */}
          {insights.length > 0 && (
            <div className="mb-8 animate-slideIn">
              <h2 className="text-white font-bold mb-4 flex items-center gap-2 text-xl">💡 Insights & Patterns</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {insights.map((insight, idx) => (
                  <div
                    key={idx}
                    className={`bg-gradient-to-br ${insight.color} text-white border border-white/20 rounded-2xl p-5 backdrop-blur-sm`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-3xl">{insight.emoji}</span>
                      <div className="flex-1">
                        <h3 className="font-bold mb-1 text-sm">{insight.title}</h3>
                        <p className="text-xs opacity-90">{insight.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Weekly Breakdown */}
          {weeklyData.length > 0 && (
            <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/10 border border-purple-500/30 rounded-2xl p-6 mb-8 animate-slideIn">
              <h2 className="text-white font-bold mb-4 flex items-center gap-2">📅 Weekly Mood Breakdown</h2>
              <div className="space-y-4">
                {weeklyData.map((week) => {
                  const maxMood = Math.max(...weeklyData.map((w) => parseFloat(String(w.avgMood)))) || 10
                  const moodPercent = (parseFloat(String(week.avgMood)) / maxMood) * 100

                  return (
                    <div key={week.day} className="pb-3 border-b border-white/10 last:border-b-0">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-white w-12 text-sm">{week.day}</span>
                        <div className="text-xs text-gray-300 flex gap-4">
                          <span>Mood: <span className="font-bold text-cyan-400">{week.avgMood}/10</span></span>
                          <span>Spent: <span className="font-bold text-green-400">₹{week.totalSpend}</span></span>
                          <span>Entries: <span className="font-bold text-purple-400">{week.count}</span></span>
                        </div>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-400 to-cyan-400 transition-all"
                          style={{ width: `${moodPercent}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Mood-Spending Correlation */}
          {moodTrend.length > 2 && (
            <div className="grid grid-cols-2 gap-5 mb-8 animate-slideIn">
              {/* Mood Distribution */}
              <div className="bg-gradient-to-br from-orange-900/40 to-orange-800/10 border border-orange-500/30 rounded-2xl p-6">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">🎯 Mood Distribution</h3>
                <div className="space-y-3">
                  {MOOD_SCALE.map((mood) => {
                    const count = moodTrend.filter((m) => m.mood === mood.level).length
                    const percentage = (count / moodTrend.length) * 100

                    return (
                      <div key={mood.level}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-300">
                            {mood.emoji} {mood.label}
                          </span>
                          <span className="font-semibold text-white">{count} ({percentage.toFixed(0)}%)</span>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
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
              <div className="bg-gradient-to-br from-green-900/40 to-green-800/10 border border-green-500/30 rounded-2xl p-6">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">💳 Spending by Mood Level</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Happy Moods (7-10)', min: 7, max: 10, color: 'from-green-400 to-blue-500', icon: '😊' },
                    { label: 'Neutral Mood (5-6)', min: 5, max: 6, color: 'from-yellow-400 to-orange-500', icon: '😐' },
                    { label: 'Low Moods (1-4)', min: 1, max: 4, color: 'from-red-400 to-orange-500', icon: '😢' },
                  ].map((range) => {
                    const entries = moodTrend.filter((m) => m.mood >= range.min && m.mood <= range.max)
                    const totalSpend = entries.reduce((sum, m) => sum + (m.amount || 0), 0)
                    const avgSpend = entries.length > 0 ? (totalSpend / entries.length).toFixed(0) : 0

                    return (
                      <div
                        key={range.label}
                        className={`p-3 rounded-lg bg-gradient-to-r ${range.color} text-white text-xs`}
                      >
                        <div className="font-semibold mb-1">{range.icon} {range.label}</div>
                        <div className="opacity-90">
                          Avg: ₹{Number(avgSpend).toLocaleString('en-IN')} | {entries.length} entries
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Recent Mood Entries Timeline */}
          {moodHistory.length > 0 && (
            <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/10 border border-blue-500/30 rounded-2xl p-6 animate-slideIn">
              <h2 className="text-white font-bold mb-4 flex items-center gap-2">📌 Recent Mood Entries</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {moodHistory
                  .slice()
                  .reverse()
                  .slice(0, 10)
                  .map((entry, idx) => {
                    const moodItem = MOOD_SCALE.find((m) => m.level === entry.mood)
                    const date = new Date(entry.date)

                    return (
                      <div
                        key={idx}
                        className="border-l-4 border-blue-400 pl-4 py-3 hover:bg-white/5 transition rounded-r-lg"
                      >
                        <div className="flex justify-between items-start mb-1">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{moodItem?.emoji}</span>
                            <div>
                              <p className="font-semibold text-white text-sm">
                                {moodItem?.label} ({entry.mood}/10)
                              </p>
                              <p className="text-xs text-gray-400">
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
                              <p className="font-semibold text-green-400 text-sm">
                                ₹{entry.amount.toLocaleString('en-IN')}
                              </p>
                              {entry.category && (
                                <p className="text-xs text-gray-400 capitalize">{entry.category}</p>
                              )}
                            </div>
                          )}
                        </div>
                        {entry.notes && (
                          <p className="text-xs text-gray-300 bg-white/5 p-2 rounded mt-2 italic border-l-2 border-blue-400">
                            "{entry.notes}"
                          </p>
                        )}
                      </div>
                    )
                  })}
              </div>
            </div>
          )}

          {/* Empty State */}
          {moodHistory.length === 0 && (
            <div className="bg-gradient-to-br from-gray-900/40 to-gray-800/10 border border-gray-500/30 rounded-2xl p-16 text-center">
              <div className="text-6xl mb-4">🌈</div>
              <h3 className="text-xl font-bold text-white mb-2">No mood entries yet</h3>
              <p className="text-gray-400 mb-6">Start tracking your mood to see patterns, insights, and spending correlations!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
