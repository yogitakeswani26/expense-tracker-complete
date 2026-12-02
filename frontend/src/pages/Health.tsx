import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { healthAPI } from '../api/health'

export default function Health() {
  const [score, setScore] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [recalculating, setRecalculating] = useState(false)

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
    setRecalculating(true)
    try {
      const res = await healthAPI.calculate()
      setScore(res.score)
    } catch (err) {
      console.error(err)
    } finally {
      setRecalculating(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
        <Sidebar />
        <div style={{ marginLeft: '220px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>💚 Financial Health</h1>
            <p style={{ color: '#9ca3af' }}>Your financial wellness score and improvement recommendations</p>
          </div>

          {score && (
            <>
              {/* Main Score Card */}
              <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.4) 0%, rgba(5,150,105,0.1) 100%)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '16px', padding: '32px', marginBottom: '32px', textAlign: 'center' }}>
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ fontSize: '72px', fontWeight: 'bold', color: score.score > 70 ? '#10b981' : score.score > 50 ? '#f59e0b' : '#ef4444', marginBottom: '8px' }}>
                    {score.score}/100
                  </div>
                  <p style={{ fontSize: '18px', color: score.score > 70 ? '#86efac' : score.score > 50 ? '#fcd34d' : '#fca5a5', fontWeight: '600' }}>
                    {score.score > 70 ? '✅ Excellent Health!' : score.score > 50 ? '⚠️ Good Health' : '❌ Needs Improvement'}
                  </p>
                </div>
              </div>

              {/* Component Scores */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
                {[
                  { icon: '💰', label: 'Saving Rate', value: `${score.savingRate?.toFixed(0)}%`, gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
                  { icon: '📊', label: 'Budget Discipline', value: `${score.budgetDiscipline?.toFixed(0)}%`, gradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)' },
                  { icon: '💳', label: 'Spending Behavior', value: `${score.spendingBehaviour?.toFixed(0)}%`, gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)' },
                  { icon: '📈', label: 'Debt Status', value: `${score.debtStatus?.toFixed(0)}%`, gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' },
                ].map((card, i) => (
                  <div key={i} style={{ background: card.gradient, border: '1px solid rgba(255,255,255,0.2)', borderRadius: '16px', padding: '20px', backdropFilter: 'blur(10px)', transition: 'all 0.2s', cursor: 'pointer' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)' }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <span style={{ fontSize: '24px' }}>{card.icon}</span>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#86efac', backgroundColor: 'rgba(34,197,94,0.3)', padding: '4px 8px', borderRadius: '4px' }}>✓</span>
                    </div>
                    <p style={{ color: '#d1d5db', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>{card.label}</p>
                    <h3 style={{ fontSize: '28px', fontWeight: 'bold', color: '#ffffff' }}>{card.value}</h3>
                  </div>
                ))}
              </div>

              {/* Recalculate Button */}
              <button onClick={handleCalculate} disabled={recalculating} style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: '#ffffff', fontWeight: 'bold', borderRadius: '10px', border: 'none', cursor: recalculating ? 'not-allowed' : 'pointer', fontSize: '16px', transition: 'all 0.2s', opacity: recalculating ? 0.6 : 1 }} onMouseEnter={(e) => !recalculating && (e.currentTarget.style.transform = 'translateY(-2px)')} onMouseLeave={(e) => !recalculating && (e.currentTarget.style.transform = 'translateY(0)')}>
                {recalculating ? '🔄 Recalculating...' : '♻️ Recalculate Score'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
