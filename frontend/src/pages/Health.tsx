import { useEffect, useState } from 'react'
import { healthAPI } from '../api/challenges'

export default function Health() {
  const [score, setScore] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadScore()
  }, [])

  const loadScore = async () => {
    setLoading(true)
    try {
      const res = await healthAPI.getLatest()
      setScore(res.score)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCalculate = async () => {
    try {
      const res = await healthAPI.calculate()
      setScore(res.score)
    } catch (err) {
      console.error(err)
    }
  }

  if (loading) return <div className="card">Loading...</div>

  return (
    <div className="card animate-fadeIn">
      <h2 className="text-2xl font-bold mb-6">💚 Financial Health Score</h2>

      {score && (
        <>
          <div className="stat-card mb-6">
            <span className="stat-label">Overall Score</span>
            <div className="stat-value" style={{ color: score.score > 70 ? '#10b981' : score.score > 50 ? '#f59e0b' : '#ef4444' }}>
              {score.score}/100
            </div>
            <p className="text-sm mt-2">
              {score.score > 70 ? '✅ Great!' : score.score > 50 ? '⚠️ Good' : '❌ Needs Improvement'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="card">
              <p className="text-sm text-gray-400">Saving Rate</p>
              <p className="text-lg font-bold">{score.savingRate?.toFixed(0)}%</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-400">Budget Discipline</p>
              <p className="text-lg font-bold">{score.budgetDiscipline?.toFixed(0)}%</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-400">Spending Behavior</p>
              <p className="text-lg font-bold">{score.spendingBehaviour?.toFixed(0)}%</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-400">Debt Status</p>
              <p className="text-lg font-bold">{score.debtStatus?.toFixed(0)}%</p>
            </div>
          </div>
        </>
      )}

      <button onClick={handleCalculate} className="btn btn-primary w-full mt-6">Recalculate Score</button>
    </div>
  )
}
