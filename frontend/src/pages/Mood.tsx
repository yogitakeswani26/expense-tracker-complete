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
  const { isAuthenticated } = useAuthStore()

  // Form state
  const [selectedMood, setSelectedMood] = useState(7)
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Data state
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
      const [statsRes, trendsRes] = await Promise.all([
        moodAPI.getStats(),
        moodAPI.getTrend(timeRange),
      ])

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
      <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '220px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  const currentMoodItem = MOOD_SCALE.find((m) => m.level === selectedMood)
  const weeklyData = getWeeklyData()
  const insights = getInsights()

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>

          {/* Header with Greeting */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <div>
              <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>😊 Mood & Spending Tracker</h1>
              <p style={{ color: '#9ca3af', marginTop: '4px' }}>Track your emotional wellness and financial patterns</p>
            </div>
            <button onClick={() => navigate('/dashboard')} style={{ padding: '8px 16px', backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', color: '#ffffff', cursor: 'pointer', transition: 'background-color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}>
              ← Back to Dashboard
            </button>
          </div>

          {/* Overview Cards - 4 metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
            {[
              { icon: '🧠', label: 'Average Mood', value: averageMood, trend: '/10', gradient: 'linear-gradient(135deg, rgba(126,34,206,0.5) 0%, rgba(79,70,229,0.5) 100%)' },
              { icon: '📊', label: 'Total Entries', value: moodHistory.length, trend: `in ${timeRange}d`, gradient: 'linear-gradient(135deg, rgba(37,99,235,0.5) 0%, rgba(30,64,175,0.5) 100%)' },
              { icon: '😊', label: 'Happy Days', value: happyDaysPercent, trend: '%', gradient: 'linear-gradient(135deg, rgba(16,185,129,0.5) 0%, rgba(5,150,105,0.5) 100%)' },
              { icon: '⭐', label: 'Mood Score', value: moodScore, trend: '%', gradient: 'linear-gradient(135deg, rgba(6,182,212,0.5) 0%, rgba(8,145,178,0.5) 100%)' },
            ].map((card, i) => (
              <div key={i} style={{ background: card.gradient, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '20px', backdropFilter: 'blur(10px)', transition: 'all 0.2s' }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'; e.currentTarget.style.transform = 'translateY(-4px)' }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = 'translateY(0)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span style={{ fontSize: '24px' }}>{card.icon}</span>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#86efac', backgroundColor: 'rgba(34,197,94,0.3)', padding: '4px 8px', borderRadius: '4px' }}>{card.trend}</span>
                </div>
                <p style={{ color: '#9ca3af', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>{card.label}</p>
                <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffffff' }}>
                  {typeof card.value === 'number' ? Math.round(card.value) : card.value}
                </h3>
              </div>
            ))}
          </div>

          {/* Add Mood Form Card */}
          <div style={{ background: 'linear-gradient(135deg, rgba(79,70,229,0.4) 0%, rgba(79,70,229,0.1) 100%)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '16px', padding: '24px', marginBottom: '32px' }}>
            <h2 style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>📝 How are you feeling?</h2>

            <form onSubmit={handleAddMood} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Mood Scale */}
              <div>
                <p style={{ fontSize: '14px', fontWeight: '600', color: '#d1d5db', marginBottom: '16px' }}>
                  Select your mood level {currentMoodItem && `${currentMoodItem.emoji}`}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '8px' }}>
                  {MOOD_SCALE.map((mood) => (
                    <button
                      key={mood.level}
                      type="button"
                      onClick={() => setSelectedMood(mood.level)}
                      style={{
                        padding: '8px',
                        borderRadius: '8px',
                        transition: 'all 0.2s',
                        textAlign: 'center',
                        border: selectedMood === mood.level ? '1px solid rgba(255,255,255,0.5)' : '1px solid rgba(255,255,255,0.1)',
                        background: selectedMood === mood.level ? 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)' : 'rgba(255,255,255,0.05)',
                        color: selectedMood === mood.level ? '#ffffff' : '#d1d5db',
                        transform: selectedMood === mood.level ? 'scale(1.1)' : 'scale(1)',
                        boxShadow: selectedMood === mood.level ? '0 4px 12px rgba(124,58,237,0.4)' : 'none',
                        cursor: 'pointer'
                      }}
                      title={mood.label}
                    >
                      <div style={{ fontSize: '20px' }}>{mood.emoji}</div>
                      <div style={{ fontSize: '12px', fontWeight: '600', marginTop: '4px' }}>{mood.level}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#d1d5db', marginBottom: '8px' }}>
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="What's on your mind? Any triggers or reasons?"
                  style={{ width: '100%', height: '80px', resize: 'none', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', padding: '12px', outline: 'none', fontSize: '14px' }}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #4f46e5 0%, #6d28d9 100%)', color: '#ffffff', fontWeight: 'bold', borderRadius: '8px', border: 'none', cursor: 'pointer', opacity: isSubmitting ? 0.5 : 1, transition: 'all 0.2s' }}
                onMouseEnter={(e) => !isSubmitting && (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={(e) => !isSubmitting && (e.currentTarget.style.transform = 'translateY(0)')}
              >
                {isSubmitting ? '📝 Recording...' : '✅ Record Mood Entry'}
              </button>
            </form>
          </div>

          {/* Insights Section */}
          {insights.length > 0 && (
            <div style={{ marginBottom: '32px' }}>
              <h2 style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '20px' }}>💡 Insights & Patterns</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
                {insights.map((insight, idx) => {
                  const bgGradient = insight.color.replace('from-', 'linear-gradient(135deg, ').replace(' to-', ' 0%, ').replace(/,\s*$/, ' 100%)')
                  return (
                    <div
                      key={idx}
                      style={{ background: bgGradient, color: '#ffffff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '16px', padding: '20px', backdropFilter: 'blur(10px)' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                        <span style={{ fontSize: '24px' }}>{insight.emoji}</span>
                        <div style={{ flex: 1 }}>
                          <h3 style={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '14px' }}>{insight.title}</h3>
                          <p style={{ fontSize: '12px', opacity: 0.9 }}>{insight.message}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Weekly Breakdown */}
          {weeklyData.length > 0 && (
            <div style={{ background: 'linear-gradient(135deg, rgba(126,34,206,0.4) 0%, rgba(109,40,217,0.1) 100%)', border: '1px solid rgba(126,34,206,0.3)', borderRadius: '16px', padding: '24px', marginBottom: '32px' }}>
              <h2 style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>📅 Weekly Mood Breakdown</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {weeklyData.map((week) => {
                  const maxMood = Math.max(...weeklyData.map((w) => parseFloat(String(w.avgMood)))) || 10
                  const moodPercent = (parseFloat(String(week.avgMood)) / maxMood) * 100

                  return (
                    <div key={week.day} style={{ paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontWeight: '600', color: '#ffffff', width: '48px', fontSize: '14px' }}>{week.day}</span>
                        <div style={{ fontSize: '12px', color: '#d1d5db', display: 'flex', gap: '16px' }}>
                          <span>Mood: <span style={{ fontWeight: 'bold', color: '#06b6d4' }}>{week.avgMood}/10</span></span>
                          <span>Spent: <span style={{ fontWeight: 'bold', color: '#10b981' }}>₹{week.totalSpend}</span></span>
                          <span>Entries: <span style={{ fontWeight: 'bold', color: '#a855f7' }}>{week.count}</span></span>
                        </div>
                      </div>
                      <div style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            background: 'linear-gradient(90deg, #c084fc 0%, #22d3ee 100%)',
                            width: `${moodPercent}%`,
                            transition: 'width 0.3s ease'
                          }}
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '32px' }}>
              {/* Mood Distribution */}
              <div style={{ background: 'linear-gradient(135deg, rgba(154,52,18,0.4) 0%, rgba(180,83,9,0.1) 100%)', border: '1px solid rgba(234,88,12,0.3)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>🎯 Mood Distribution</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {MOOD_SCALE.map((mood) => {
                    const count = moodTrend.filter((m) => m.mood === mood.level).length
                    const percentage = (count / moodTrend.length) * 100

                    return (
                      <div key={mood.level}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                          <span style={{ color: '#d1d5db' }}>
                            {mood.emoji} {mood.label}
                          </span>
                          <span style={{ fontWeight: '600', color: '#ffffff' }}>{count} ({percentage.toFixed(0)}%)</span>
                        </div>
                        <div style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
                          <div
                            style={{
                              height: '100%',
                              background: 'linear-gradient(90deg, #f97316 0%, #ea580c 100%)',
                              width: `${percentage}%`,
                              transition: 'width 0.3s ease'
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Spending by Mood Category */}
              <div style={{ background: 'linear-gradient(135deg, rgba(5,150,105,0.4) 0%, rgba(20,184,166,0.1) 100%)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>💳 Spending by Mood Level</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { label: 'Happy Moods (7-10)', min: 7, max: 10, gradient: 'linear-gradient(135deg, #4ade80 0%, #3b82f6 100%)', icon: '😊' },
                    { label: 'Neutral Mood (5-6)', min: 5, max: 6, gradient: 'linear-gradient(135deg, #facc15 0%, #f97316 100%)', icon: '😐' },
                    { label: 'Low Moods (1-4)', min: 1, max: 4, gradient: 'linear-gradient(135deg, #f87171 0%, #f97316 100%)', icon: '😢' },
                  ].map((range) => {
                    const entries = moodTrend.filter((m) => m.mood >= range.min && m.mood <= range.max)
                    const totalSpend = entries.reduce((sum, m) => sum + (m.amount || 0), 0)
                    const avgSpend = entries.length > 0 ? (totalSpend / entries.length).toFixed(0) : 0

                    return (
                      <div
                        key={range.label}
                        style={{
                          padding: '12px',
                          borderRadius: '8px',
                          background: range.gradient,
                          color: '#ffffff',
                          fontSize: '12px'
                        }}
                      >
                        <div style={{ fontWeight: '600', marginBottom: '4px' }}>{range.icon} {range.label}</div>
                        <div style={{ opacity: 0.9 }}>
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
            <div style={{ background: 'linear-gradient(135deg, rgba(37,99,235,0.4) 0%, rgba(30,58,138,0.1) 100%)', border: '1px solid rgba(37,99,235,0.3)', borderRadius: '16px', padding: '24px' }}>
              <h2 style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>📌 Recent Mood Entries</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '400px', overflowY: 'auto' }}>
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
                        style={{
                          borderLeft: '4px solid #60a5fa',
                          paddingLeft: '16px',
                          paddingTop: '12px',
                          paddingBottom: '12px',
                          borderRadius: '0 8px 8px 0',
                          transition: 'background-color 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontSize: '20px' }}>{moodItem?.emoji}</span>
                            <div>
                              <p style={{ fontWeight: '600', color: '#ffffff', fontSize: '14px' }}>
                                {moodItem?.label} ({entry.mood}/10)
                              </p>
                              <p style={{ fontSize: '12px', color: '#9ca3af' }}>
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
                            <div style={{ textAlign: 'right' }}>
                              <p style={{ fontWeight: '600', color: '#10b981', fontSize: '14px' }}>
                                ₹{entry.amount.toLocaleString('en-IN')}
                              </p>
                              {entry.category && (
                                <p style={{ fontSize: '12px', color: '#9ca3af', textTransform: 'capitalize' }}>{entry.category}</p>
                              )}
                            </div>
                          )}
                        </div>
                        {entry.notes && (
                          <p style={{ fontSize: '12px', color: '#d1d5db', backgroundColor: 'rgba(255,255,255,0.05)', padding: '8px', borderRadius: '4px', marginTop: '8px', fontStyle: 'italic', borderLeft: '2px solid #60a5fa' }}>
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
            <div style={{ background: 'linear-gradient(135deg, rgba(55,65,81,0.4) 0%, rgba(55,65,81,0.1) 100%)', border: '1px solid rgba(107,114,128,0.3)', borderRadius: '16px', padding: '64px 32px', textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🌈</div>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>No mood entries yet</h3>
              <p style={{ color: '#9ca3af', marginBottom: '24px' }}>Start tracking your mood to see patterns, insights, and spending correlations!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
