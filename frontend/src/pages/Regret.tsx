import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { regretAPI } from '../api/regret'

export default function Regret() {
  const [regrets, setRegrets] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [form, setForm] = useState({ amount: '', category: 'food', description: '', regretLevel: 3 })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [resAll, resStats] = await Promise.all([regretAPI.getAll(), regretAPI.getStats()])
      setRegrets(resAll.regrets || [])
      setStats(resStats.stats)
    } catch (err) {
      console.error(err)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await regretAPI.add('', parseFloat(form.amount), form.category, form.description, form.regretLevel.toString())
      setForm({ amount: '', category: 'food', description: '', regretLevel: 3 })
      await loadData()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>😔 Regret Tracker</h1>
            <p style={{ color: '#9ca3af' }}>Log regretted purchases and learn spending patterns</p>
          </div>

          {/* Stats Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
            {[
              { icon: '💸', label: 'Total Regretted', value: `₹${stats ? (stats.totalRegrettedAmount as number).toLocaleString('en-IN') : '0'}`, gradient: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)' },
              { icon: '📊', label: 'Entries', value: regrets.length, gradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)' },
              { icon: '😢', label: 'Avg Regret Level', value: regrets.length > 0 ? (regrets.reduce((sum, r) => sum + r.regretLevel, 0) / regrets.length).toFixed(1) : '0', gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)' },
              { icon: '⚠️', label: 'High Regrets', value: regrets.filter((r) => r.regretLevel >= 4).length, gradient: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)' },
            ].map((stat, i) => (
              <div key={i} style={{ background: stat.gradient, border: '1px solid rgba(255,255,255,0.2)', borderRadius: '16px', padding: '20px', backdropFilter: 'blur(10px)', transition: 'all 0.2s', cursor: 'pointer' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)' }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span style={{ fontSize: '24px' }}>{stat.icon}</span>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#86efac', backgroundColor: 'rgba(34,197,94,0.3)', padding: '4px 8px', borderRadius: '4px' }}>✓</span>
                </div>
                <p style={{ color: '#d1d5db', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>{stat.label}</p>
                <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffffff' }}>{stat.value}</h3>
              </div>
            ))}
          </div>

          {/* Form */}
          <div style={{ background: 'linear-gradient(135deg, rgba(126,34,206,0.2) 0%, rgba(109,40,217,0.1) 100%)', border: '1px solid rgba(126,34,206,0.3)', borderRadius: '16px', padding: '24px', marginBottom: '32px' }}>
            <h2 style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '16px' }}>📝 Log a Regretted Purchase</h2>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <input type="number" placeholder="Amount (₹)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }} required />
              <input placeholder="What did you buy? Why do you regret it?" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }} required />
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'space-between' }}>
                <p style={{ color: '#d1d5db', fontSize: '12px', fontWeight: '600' }}>How much do you regret?</p>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {[1, 2, 3, 4, 5].map((level) => (
                    <button key={level} type="button" onClick={() => setForm({ ...form, regretLevel: level })} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: 'none', backgroundColor: form.regretLevel === level ? '#7c3aed' : 'rgba(255,255,255,0.1)', color: '#ffffff', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={(e) => form.regretLevel !== level && (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)')} onMouseLeave={(e) => form.regretLevel !== level && (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)')}>
                      {level}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)', color: '#ffffff', fontWeight: 'bold', borderRadius: '8px', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)' }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}>💾 Log Regret</button>
            </form>
          </div>

          {/* Entries List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {regrets.length === 0 && <p style={{ color: '#9ca3af', textAlign: 'center', paddingTop: '32px' }}>No regrets logged yet. Keep making better decisions! 🎯</p>}
            {regrets.map((regret, i) => (
              <div key={i} style={{ background: 'rgba(30,30,50,0.6)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '16px', transition: 'all 0.2s' }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(220,38,38,0.5)' }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <p style={{ color: '#ffffff', fontWeight: '600', flex: 1 }}>{regret.description}</p>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', backgroundColor: `rgba(220,38,38,0.3)`, color: '#fca5a5', padding: '4px 8px', borderRadius: '4px', marginLeft: '8px' }}>Level {regret.regretLevel}/5</span>
                </div>
                <p style={{ color: '#10b981', fontWeight: '600' }}>₹{parseFloat(regret.amount).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
