import { useEffect, useState } from 'react'
import { challengesAPI } from '../api/challenges'

export default function Challenges() {
  const [active, setActive] = useState<any>(null)
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [resActive, resStats] = await Promise.all([challengesAPI.getActive(), challengesAPI.getStats()])
      setActive(resActive.challenge)
      setStats(resStats.stats)
    } catch (err) {
      console.error(err)
    }
  }

  const handleStart = async (type: string, duration: number) => {
    try {
      await challengesAPI.start(type, duration)
      await loadData()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="card animate-fadeIn">
      <h2 className="text-2xl font-bold mb-6">🏆 Challenges</h2>

      {active && (
        <div className="stat-card mb-6">
          <span className="stat-label">Active Challenge</span>
          <p className="text-lg font-bold">{active.duration} Days</p>
          <div className="progress-bar mt-3">
            <div className="progress-fill" style={{ width: `${(active.daysCompleted / active.duration) * 100}%` }}></div>
          </div>
          <p className="text-sm mt-2">{active.daysCompleted} / {active.duration} days</p>
        </div>
      )}

      {stats && (
        <div className="mb-6">
          <p className="text-lg font-semibold">Completed: {stats.completed}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3">
        <button onClick={() => handleStart('no-spend', 7)} className="btn btn-primary w-full">Start 7-Day No-Spend</button>
        <button onClick={() => handleStart('no-spend', 15)} className="btn btn-primary w-full">Start 15-Day No-Spend</button>
        <button onClick={() => handleStart('no-spend', 30)} className="btn btn-primary w-full">Start 30-Day No-Spend</button>
      </div>
    </div>
  )
}
