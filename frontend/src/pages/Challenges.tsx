import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { challengesAPI } from '../api/challenges'

interface Challenge {
  _id: string
  type: 'no-spend' | 'savings' | 'budget-discipline'
  duration: number
  daysCompleted: number
  startDate: Date
  endDate: Date
  isActive: boolean
  targetAmount?: number
  amountAchieved?: number
  createdAt: Date
}

interface LeaderboardEntry {
  userId: string
  userName: string
  avatar?: string
  challengesCompleted: number
  currentStreak: number
  totalPoints: number
}

interface CelebrationState {
  show: boolean
  type: 'complete' | 'milestone' | 'streak'
}

export default function Challenges() {
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null)
  const [stats, setStats] = useState<any>(null)
  const [history, setHistory] = useState<Challenge[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [streak, setStreak] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Form states
  const [selectedType, setSelectedType] = useState<string>('no-spend')
  const [selectedDuration, setSelectedDuration] = useState<number>(7)
  const [formSubmitting, setFormSubmitting] = useState(false)

  // UI states
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'leaderboard'>('overview')
  const [celebration, setCelebration] = useState<CelebrationState>({ show: false, type: 'complete' })

  // Celebration particles
  const [particles, setParticles] = useState<{ id: number; left: number; delay: number }[]>([])

  useEffect(() => {
    loadAllData()
  }, [])

  const loadAllData = async () => {
    try {
      setLoading(true)
      const [resActive, resStats, resHistory, resLeaderboard, resStreak] = await Promise.all([
        challengesAPI.getActive(),
        challengesAPI.getStats(),
        challengesAPI.getHistory(10),
        challengesAPI.getLeaderboard(),
        challengesAPI.getStreak(),
      ])

      setActiveChallenge(resActive.challenge || null)
      setStats(resStats.stats || {})
      setHistory(resHistory.challenges || [])
      setLeaderboard(resLeaderboard.leaderboard || [])
      setStreak(resStreak.streak || 0)
      setError(null)
    } catch (err) {
      console.error('Error loading challenge data:', err)
      setError('Failed to load challenge data')
    } finally {
      setLoading(false)
    }
  }

  const handleStartChallenge = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedType || !selectedDuration) return

    try {
      setFormSubmitting(true)
      const result = await challengesAPI.start(selectedType, selectedDuration)
      if (result.success || result.challenge) {
        setActiveChallenge(result.challenge)
        triggerCelebration('complete')
        await loadAllData()
      }
    } catch (err) {
      console.error('Error starting challenge:', err)
      setError('Failed to start challenge')
    } finally {
      setFormSubmitting(false)
    }
  }

  const triggerCelebration = (type: 'complete' | 'milestone' | 'streak') => {
    setCelebration({ show: true, type })
    // Create particles for animation
    const newParticles = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.3,
    }))
    setParticles(newParticles)
    setTimeout(() => {
      setCelebration({ show: false, type })
      setParticles([])
    }, 3500)
  }

  const getChallengeEmoji = (type: string) => {
    const emojis: { [key: string]: string } = {
      'no-spend': '🚫',
      'savings': '💰',
      'budget-discipline': '📊',
    }
    return emojis[type] || '🎯'
  }

  const getChallengeName = (type: string) => {
    const names: { [key: string]: string } = {
      'no-spend': 'No-Spend Challenge',
      'savings': 'Savings Goal',
      'budget-discipline': 'Budget Discipline',
    }
    return names[type] || 'Challenge'
  }

  const calculateProgress = (challenge: Challenge) => {
    return Math.min(100, (challenge.daysCompleted / challenge.duration) * 100)
  }

  const renderCelebration = () => {
    if (!celebration.show) return null

    const celebrationData = {
      complete: { emoji: '🎉', message: 'Challenge Started!', color: 'from-purple-500' },
      milestone: { emoji: '⭐', message: 'Milestone Reached!', color: 'from-yellow-500' },
      streak: { emoji: '🔥', message: 'You are on FIRE!', color: 'from-orange-500' },
    }

    const data = celebrationData[celebration.type]

    return (
      <div className="fixed inset-0 pointer-events-none flex items-center justify-center">
        {/* Particles */}
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute text-2xl animate-pulse"
            style={{
              left: `${p.left}%`,
              top: '50%',
              animation: `celebrateFloat 3s ease-out ${p.delay}s forwards`,
            }}
          >
            {data.emoji}
          </div>
        ))}

        {/* Main celebration message */}
        <div
          className={`bg-gradient-to-r ${data.color} to-blue-500 rounded-2xl px-8 py-6 shadow-2xl animate-scaleIn`}
          style={{
            animation: `scaleIn 0.5s ease-out, fadeOut 0.5s ease-out 3s forwards`,
          }}
        >
          <div className="text-center">
            <p className="text-5xl mb-3 animate-bounce">{data.emoji}</p>
            <p className="text-white font-black text-2xl">{data.message}</p>
            <p className="text-white/80 text-sm mt-2">Great progress on your financial journey!</p>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="app-sidebar-layout" style={{ backgroundColor: '#0a0e27' }}>
        <Sidebar />
        <div className="app-sidebar-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(139, 92, 246, 0.2)', borderTopColor: '#8b5cf6', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-sidebar-layout" style={{ backgroundColor: '#0a0e27' }}>
      <Sidebar />
      <div className="app-sidebar-content">
        <div style={{ padding: '32px', maxWidth: '1400px', animation: 'fadeIn 0.4s ease-in' }}>
          <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes celebrateFloat {
          0% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-100px) scale(0);
          }
        }
        .animate-scaleIn { animation: scaleIn 0.5s ease-out; }
        .animate-fadeIn { animation: fadeIn 0.4s ease-in; }
        .animate-bounce { animation: bounce 1s infinite; }
        .animate-pulse { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
      {renderCelebration()}

      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'white', marginBottom: '4px' }}>
          🏆 Spending Challenges
        </h1>
        <p style={{ color: '#9ca3af', marginTop: '4px', fontSize: '0.875rem' }}>
          Master your spending habits and unlock achievements
        </p>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', marginBottom: '24px', color: '#fca5a5', fontSize: '0.875rem' }}>
          ❌ {error}
        </div>
      )}

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '16px' }}>
        {(['overview', 'history', 'leaderboard'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '12px 16px',
              fontSize: '0.875rem',
              fontWeight: 600,
              color: activeTab === tab ? '#a78bfa' : '#9ca3af',
              backgroundColor: 'transparent',
              border: 'none',
              borderBottom: activeTab === tab ? '2px solid #a78bfa' : 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              textTransform: 'capitalize',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Stat Cards Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '8px' }}>
            {/* Active Challenge Card */}
            <div style={{ backgroundImage: 'linear-gradient(135deg, rgba(139, 92, 246, 0.3), rgba(59, 130, 246, 0.1))', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '16px', padding: '20px', backdropFilter: 'blur(10px)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '1.5rem' }}>🎯</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#86efac', backgroundColor: 'rgba(34, 197, 94, 0.2)', padding: '4px 8px', borderRadius: '6px' }}>
                  {activeChallenge?.isActive ? 'ACTIVE' : 'READY'}
                </span>
              </div>
              <p style={{ color: '#d1d5db', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>ACTIVE CHALLENGE</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'white', marginBottom: '4px' }}>
                {activeChallenge?.isActive ? '1' : '0'}
              </h3>
              <p style={{ color: '#9ca3af', fontSize: '0.75rem' }}>{activeChallenge?.isActive ? 'In Progress' : 'None'}</p>
            </div>

            {/* Streak Card */}
            <div style={{ backgroundImage: 'linear-gradient(135deg, rgba(249, 115, 22, 0.3), rgba(217, 119, 6, 0.1))', border: '1px solid rgba(249, 115, 22, 0.3)', borderRadius: '16px', padding: '20px', backdropFilter: 'blur(10px)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '1.5rem' }}>🔥</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fbbf24', backgroundColor: 'rgba(217, 119, 6, 0.2)', padding: '4px 8px', borderRadius: '6px' }}>
                  ON FIRE
                </span>
              </div>
              <p style={{ color: '#d1d5db', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>CURRENT STREAK</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fbbf24', marginBottom: '4px' }}>
                {streak}
              </h3>
              <p style={{ color: '#9ca3af', fontSize: '0.75rem' }}>Days in a row</p>
            </div>

            {/* Completed Card */}
            <div style={{ backgroundImage: 'linear-gradient(135deg, rgba(34, 197, 94, 0.3), rgba(5, 150, 105, 0.1))', border: '1px solid rgba(34, 197, 94, 0.3)', borderRadius: '16px', padding: '20px', backdropFilter: 'blur(10px)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '1.5rem' }}>✅</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#86efac', backgroundColor: 'rgba(34, 197, 94, 0.2)', padding: '4px 8px', borderRadius: '6px' }}>
                  TROPHY
                </span>
              </div>
              <p style={{ color: '#d1d5db', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>COMPLETED</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#86efac', marginBottom: '4px' }}>
                {stats?.completed || 0}
              </h3>
              <p style={{ color: '#9ca3af', fontSize: '0.75rem' }}>Challenges</p>
            </div>

            {/* Points Card */}
            <div style={{ backgroundImage: 'linear-gradient(135deg, rgba(236, 72, 153, 0.3), rgba(190, 24, 93, 0.1))', border: '1px solid rgba(236, 72, 153, 0.3)', borderRadius: '16px', padding: '20px', backdropFilter: 'blur(10px)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '1.5rem' }}>⭐</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f472b6', backgroundColor: 'rgba(236, 72, 153, 0.2)', padding: '4px 8px', borderRadius: '6px' }}>
                  EARNED
                </span>
              </div>
              <p style={{ color: '#d1d5db', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>POINTS EARNED</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#f472b6', marginBottom: '4px' }}>
                {(stats?.totalPoints || 0).toLocaleString()}
              </h3>
              <p style={{ color: '#9ca3af', fontSize: '0.75rem' }}>Total</p>
            </div>
          </div>

          {/* Current Challenge Section */}
          {activeChallenge && activeChallenge.isActive ? (
            <div style={{ backgroundImage: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(59, 130, 246, 0.05))', border: '2px solid rgba(139, 92, 246, 0.4)', borderRadius: '20px', padding: '28px', backdropFilter: 'blur(10px)' }}>
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '12px', color: 'white' }}>
                    <span style={{ fontSize: '1.5rem' }}>{getChallengeEmoji(activeChallenge.type)}</span>
                    {getChallengeName(activeChallenge.type)}
                  </h3>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#86efac', backgroundColor: 'rgba(34, 197, 94, 0.2)', padding: '6px 12px', borderRadius: '8px' }}>
                    ACTIVE NOW
                  </span>
                </div>
                <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                  Started {new Date(activeChallenge.startDate).toLocaleDateString()}
                </p>
              </div>

              {/* Progress Bar */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ color: 'white', fontSize: '0.875rem', fontWeight: 600 }}>
                    {activeChallenge.daysCompleted} / {activeChallenge.duration} days
                  </span>
                  <span style={{ color: '#a78bfa', fontSize: '0.875rem', fontWeight: 700 }}>
                    {Math.round(calculateProgress(activeChallenge))}%
                  </span>
                </div>
                <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '12px', height: '12px', overflow: 'hidden', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                  <div
                    style={{
                      height: '100%',
                      backgroundImage: 'linear-gradient(90deg, #8b5cf6, #a78bfa)',
                      width: `${calculateProgress(activeChallenge)}%`,
                      transition: 'width 0.5s ease',
                    }}
                  />
                </div>
              </div>

              {/* Info Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  <p style={{ color: '#9ca3af', fontSize: '0.75rem', fontWeight: 600, marginBottom: '6px' }}>DAYS REMAINING</p>
                  <p style={{ color: '#86efac', fontSize: '1.5rem', fontWeight: 900 }}>
                    {Math.max(0, activeChallenge.duration - activeChallenge.daysCompleted)}
                  </p>
                </div>
                <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  <p style={{ color: '#9ca3af', fontSize: '0.75rem', fontWeight: 600, marginBottom: '6px' }}>END DATE</p>
                  <p style={{ color: 'white', fontSize: '1rem', fontWeight: 700 }}>
                    {new Date(activeChallenge.endDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', border: '2px dashed rgba(139, 92, 246, 0.3)', borderRadius: '20px', padding: '40px', textAlign: 'center' }}>
              <p style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🎯</p>
              <p style={{ color: 'white', fontWeight: 700, marginBottom: '8px', fontSize: '1.125rem' }}>No Active Challenge</p>
              <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Start a new challenge to begin tracking your spending habits</p>
            </div>
          )}

          {/* Start Challenge Form */}
          <div style={{ backgroundImage: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(139, 92, 246, 0.05))', border: '1px solid rgba(139, 92, 246, 0.2)', borderRadius: '20px', padding: '28px', backdropFilter: 'blur(10px)' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '20px', color: 'white' }}>
              🚀 Start New Challenge
            </h3>
            <form onSubmit={handleStartChallenge} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Challenge Type */}
              <div>
                <label style={{ display: 'block', color: 'white', fontSize: '0.875rem', fontWeight: 600, marginBottom: '10px' }}>
                  Challenge Type
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '12px',
                    color: 'white',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                  }}
                >
                  <option value="no-spend" style={{ backgroundColor: '#1f2937', color: 'white' }}>
                    🚫 No-Spend Challenge
                  </option>
                  <option value="savings" style={{ backgroundColor: '#1f2937', color: 'white' }}>
                    💰 Savings Goal
                  </option>
                  <option value="budget-discipline" style={{ backgroundColor: '#1f2937', color: 'white' }}>
                    📊 Budget Discipline
                  </option>
                </select>
              </div>

              {/* Duration Buttons */}
              <div>
                <label style={{ display: 'block', color: 'white', fontSize: '0.875rem', fontWeight: 600, marginBottom: '10px' }}>
                  Duration
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                  {[7, 15, 30].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setSelectedDuration(days)}
                      style={{
                        padding: '14px 16px',
                        borderRadius: '12px',
                        fontWeight: 600,
                        fontSize: '0.875rem',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        backgroundColor: selectedDuration === days ? '#8b5cf6' : 'rgba(255, 255, 255, 0.05)',
                        color: selectedDuration === days ? 'white' : '#9ca3af',
                        borderColor: selectedDuration === days ? '#8b5cf6' : 'rgba(139, 92, 246, 0.2)',
                        borderWidth: '1px',
                      }}
                    >
                      {days} days
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={formSubmitting || !!activeChallenge?.isActive}
                style={{
                  padding: '14px 24px',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  border: 'none',
                  cursor: formSubmitting || !!activeChallenge?.isActive ? 'not-allowed' : 'pointer',
                  backgroundImage: !activeChallenge?.isActive ? 'linear-gradient(135deg, #8b5cf6, #a78bfa)' : 'none',
                  backgroundColor: activeChallenge?.isActive ? 'rgba(139, 92, 246, 0.2)' : undefined,
                  color: 'white',
                  opacity: formSubmitting || !!activeChallenge?.isActive ? 0.6 : 1,
                  transition: 'all 0.3s ease',
                }}
              >
                {formSubmitting ? '⏳ Starting Challenge...' : activeChallenge?.isActive ? '⏸️ Challenge In Progress' : '🎯 Start Challenge'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {history.length > 0 ? (
            history.map((challenge) => (
              <div
                key={challenge._id}
                style={{
                  backgroundImage: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02))',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '16px',
                  padding: '20px',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.4)'
                  e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ fontSize: '2.5rem' }}>{getChallengeEmoji(challenge.type)}</div>
                    <div>
                      <h4 style={{ fontWeight: 600, color: 'white' }}>{getChallengeName(challenge.type)}</h4>
                      <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '4px' }}>
                        {new Date(challenge.startDate).toLocaleDateString()} → {new Date(challenge.endDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: challenge.isActive ? '#a78bfa' : '#86efac',
                      backgroundColor: challenge.isActive ? 'rgba(139, 92, 246, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                      padding: '6px 12px',
                      borderRadius: '8px',
                    }}
                  >
                    {challenge.isActive ? '🔄 ACTIVE' : '✅ COMPLETED'}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', textAlign: 'center' }}>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600, marginBottom: '6px' }}>PROGRESS</p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 900, color: 'white' }}>
                      {Math.round(calculateProgress(challenge))}%
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600, marginBottom: '6px' }}>DAYS</p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 900, color: 'white' }}>
                      {challenge.daysCompleted}/{challenge.duration}
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600, marginBottom: '6px' }}>POINTS</p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 900, color: '#86efac' }}>
                      +{Math.round(challenge.daysCompleted * 10)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', padding: '40px', textAlign: 'center' }}>
              <p style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📋</p>
              <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>No challenge history yet</p>
            </div>
          )}
        </div>
      )}

      {/* Leaderboard Tab */}
      {activeTab === 'leaderboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {leaderboard.length > 0 ? (
            leaderboard.map((entry, index) => {
              const getMedalColor = (rank: number) => {
                if (rank === 0) return { emoji: '🥇', color: 'rgba(217, 119, 6, 0.3)' }
                if (rank === 1) return { emoji: '🥈', color: 'rgba(107, 114, 128, 0.3)' }
                if (rank === 2) return { emoji: '🥉', color: 'rgba(217, 119, 6, 0.2)' }
                return { emoji: null, color: 'rgba(255, 255, 255, 0.05)' }
              }

              const medal = getMedalColor(index)

              return (
                <div
                  key={entry.userId}
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${medal.color}, rgba(255, 255, 255, 0.02))`,
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '14px',
                    padding: '16px',
                    backdropFilter: 'blur(10px)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                  }}
                >
                  {/* Rank Badge */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      fontSize: '1.5rem',
                      fontWeight: 900,
                    }}
                  >
                    {medal.emoji || `#${index + 1}`}
                  </div>

                  {/* User Info */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      {entry.avatar && (
                        <img
                          src={entry.avatar}
                          alt={entry.userName}
                          style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                      )}
                      <div>
                        <p style={{ fontWeight: 600, color: 'white', fontSize: '0.875rem' }}>{entry.userName}</p>
                        <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                          {entry.challengesCompleted} challenges • {entry.currentStreak}🔥 streak
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Points */}
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '1rem', fontWeight: 900, color: '#a78bfa' }}>
                      {entry.totalPoints.toLocaleString()}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Points</p>
                  </div>
                </div>
              )
            })
          ) : (
            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', padding: '40px', textAlign: 'center' }}>
              <p style={{ fontSize: '2.5rem', marginBottom: '12px' }}>👥</p>
              <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Leaderboard data not available</p>
            </div>
          )}
        </div>
      )}
        </div>
      </div>
    </div>
  )
}
