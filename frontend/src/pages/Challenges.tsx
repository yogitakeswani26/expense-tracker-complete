import { useEffect, useState } from 'react'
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
        setCelebration({ show: true, type: 'complete' })
        setTimeout(() => setCelebration({ show: false, type: 'complete' }), 3000)
        await loadAllData()
      }
    } catch (err) {
      console.error('Error starting challenge:', err)
      setError('Failed to start challenge')
    } finally {
      setFormSubmitting(false)
    }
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

    const celebrationMessages = {
      complete: '🎉 Challenge Started! Keep Going!',
      milestone: '⭐ Milestone Reached!',
      streak: '🔥 You are on FIRE!',
    }

    return (
      <div className="celebration-overlay animate-scaleIn">
        <div className="celebration-content">
          <div className="celebration-emoji">
            {celebration.type === 'complete' && '🎉'}
            {celebration.type === 'milestone' && '⭐'}
            {celebration.type === 'streak' && '🔥'}
          </div>
          <p className="celebration-text">{celebrationMessages[celebration.type]}</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="card animate-fadeIn">
        <h2 className="text-2xl font-bold mb-6">🏆 Challenges</h2>
        <div className="flex items-center justify-center py-12">
          <div className="animate-pulse text-text-secondary">Loading challenges...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="card animate-fadeIn">
      {renderCelebration()}

      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">🏆 Challenges</h2>
        <p className="text-text-secondary text-sm">Master your spending habits with daily challenges</p>
      </div>

      {error && (
        <div className="alert alert-error mb-6">
          <span>❌ {error}</span>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 border-b border-gray-700">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 font-semibold transition-all ${
            activeTab === 'overview'
              ? 'text-purple border-b-2 border-purple'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 font-semibold transition-all ${
            activeTab === 'history'
              ? 'text-purple border-b-2 border-purple'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          History
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`px-4 py-2 font-semibold transition-all ${
            activeTab === 'leaderboard'
              ? 'text-purple border-b-2 border-purple'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Leaderboard
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Daily Streak */}
          {streak > 0 && (
            <div className="streak-gradient card border-2 border-yellow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary uppercase font-semibold">Current Streak</p>
                  <p className="text-4xl font-bold text-yellow mt-2">{streak} 🔥</p>
                  <p className="text-sm text-text-secondary mt-1">Days in a row!</p>
                </div>
                <div className="text-6xl opacity-30">🔥</div>
              </div>
            </div>
          )}

          {/* Stats Summary */}
          {stats && (
            <div className="grid grid-cols-3 gap-4">
              <div className="stat-card">
                <span className="stat-label">Challenges</span>
                <p className="text-2xl font-bold">{stats.completed || 0}</p>
                <p className="text-xs text-text-secondary mt-1">Completed</p>
              </div>
              <div className="stat-card">
                <span className="stat-label">Total Points</span>
                <p className="text-2xl font-bold">{(stats.totalPoints || 0).toLocaleString()}</p>
                <p className="text-xs text-text-secondary mt-1">Earned</p>
              </div>
              <div className="stat-card">
                <span className="stat-label">Win Rate</span>
                <p className="text-2xl font-bold">{stats.winRate || 0}%</p>
                <p className="text-xs text-text-secondary mt-1">Success</p>
              </div>
            </div>
          )}

          {/* Active Challenge */}
          {activeChallenge && activeChallenge.isActive ? (
            <div className="card border-2 border-purple">
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <span className="text-2xl">{getChallengeEmoji(activeChallenge.type)}</span>
                    {getChallengeName(activeChallenge.type)}
                  </h3>
                  <span className="badge badge-purple">Active</span>
                </div>
                <p className="text-sm text-text-secondary">
                  Started {new Date(activeChallenge.startDate).toLocaleDateString()}
                </p>
              </div>

              {/* Progress Visualization */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold">{activeChallenge.daysCompleted} / {activeChallenge.duration} days</span>
                  <span className="text-sm font-bold text-purple">{Math.round(calculateProgress(activeChallenge))}%</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${calculateProgress(activeChallenge)}%` }}
                  ></div>
                </div>
              </div>

              {/* Days Remaining */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-bg-darker rounded-lg p-3">
                  <p className="text-xs text-text-secondary">Days Remaining</p>
                  <p className="text-2xl font-bold text-green">
                    {Math.max(0, activeChallenge.duration - activeChallenge.daysCompleted)}
                  </p>
                </div>
                <div className="bg-bg-darker rounded-lg p-3">
                  <p className="text-xs text-text-secondary">End Date</p>
                  <p className="text-sm font-bold">
                    {new Date(activeChallenge.endDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="card border border-dashed border-purple text-center py-8">
              <p className="text-2xl mb-2">🎯</p>
              <p className="text-text-primary font-semibold mb-2">No Active Challenge</p>
              <p className="text-text-secondary text-sm">Start a challenge to begin tracking your spending habits</p>
            </div>
          )}

          {/* Start Challenge Form */}
          <div className="card bg-gradient-to-br from-bg-card to-purple/10">
            <h3 className="text-lg font-bold mb-4">Start New Challenge</h3>
            <form onSubmit={handleStartChallenge} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Challenge Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full"
                >
                  <option value="no-spend">🚫 No-Spend Challenge</option>
                  <option value="savings">💰 Savings Goal</option>
                  <option value="budget-discipline">📊 Budget Discipline</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Duration</label>
                <div className="grid grid-cols-3 gap-3">
                  {[7, 15, 30].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setSelectedDuration(days)}
                      className={`p-3 rounded-lg font-semibold transition-all ${
                        selectedDuration === days
                          ? 'bg-purple text-white'
                          : 'bg-bg-darker text-text-secondary hover:bg-purple/20'
                      }`}
                    >
                      {days} days
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={formSubmitting || !!activeChallenge?.isActive}
                className={`btn w-full ${
                  activeChallenge?.isActive
                    ? 'opacity-50 cursor-not-allowed bg-bg-darker'
                    : 'btn-primary'
                }`}
              >
                {formSubmitting ? 'Starting...' : activeChallenge?.isActive ? 'Challenge In Progress' : 'Start Challenge'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {history.length > 0 ? (
            history.map((challenge) => (
              <div key={challenge._id} className="card hover:border-purple transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{getChallengeEmoji(challenge.type)}</div>
                    <div>
                      <h4 className="font-semibold">{getChallengeName(challenge.type)}</h4>
                      <p className="text-xs text-text-secondary">
                        {new Date(challenge.startDate).toLocaleDateString()} - {new Date(challenge.endDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className={`badge ${challenge.isActive ? 'badge-purple' : 'badge-green'}`}>
                    {challenge.isActive ? 'Active' : 'Completed'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-xs text-text-secondary">Progress</p>
                    <p className="text-lg font-bold">{Math.round(calculateProgress(challenge))}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">Days</p>
                    <p className="text-lg font-bold">{challenge.daysCompleted}/{challenge.duration}</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">Points</p>
                    <p className="text-lg font-bold text-green">+{Math.round(challenge.daysCompleted * 10)}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="card text-center py-8">
              <p className="text-2xl mb-2">📋</p>
              <p className="text-text-secondary">No challenge history yet</p>
            </div>
          )}
        </div>
      )}

      {/* Leaderboard Tab */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-4">
          {leaderboard.length > 0 ? (
            leaderboard.map((entry, index) => (
              <div key={entry.userId} className="card">
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-bg-darker">
                    {index === 0 && <span className="text-2xl">🥇</span>}
                    {index === 1 && <span className="text-2xl">🥈</span>}
                    {index === 2 && <span className="text-2xl">🥉</span>}
                    {index > 2 && <span className="font-bold text-purple">#{index + 1}</span>}
                  </div>

                  {/* User Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {entry.avatar && (
                        <img
                          src={entry.avatar}
                          alt={entry.userName}
                          className="w-8 h-8 rounded-full"
                        />
                      )}
                      <div>
                        <p className="font-semibold">{entry.userName}</p>
                        <p className="text-xs text-text-secondary">
                          {entry.challengesCompleted} challenges · {entry.currentStreak}🔥 streak
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Points */}
                  <div className="text-right">
                    <p className="text-lg font-bold text-purple">{entry.totalPoints.toLocaleString()}</p>
                    <p className="text-xs text-text-secondary">Points</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="card text-center py-8">
              <p className="text-2xl mb-2">👥</p>
              <p className="text-text-secondary">Leaderboard data not available</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
