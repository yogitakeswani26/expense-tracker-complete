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
      await regretAPI.add('', parseFloat(form.amount), form.category, form.description, parseInt(form.regretLevel))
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
        <div className="card animate-fadeIn">
      <h2 className="text-2xl font-bold mb-6">😔 Regret Tracker</h2>

      {stats && (
        <div className="stat-card mb-6">
          <span className="stat-label">Total Regretted Spending</span>
          <div className="stat-value">₹{stats.totalRegrettedAmount}</div>
        </div>
      )}

      <form onSubmit={handleAdd} className="card mb-6 space-y-4">
        <input type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setForm({ ...form, regretLevel: level })}
              className={`flex-1 py-2 rounded ${form.regretLevel === level ? 'bg-purple text-white' : 'bg-gray-700'}`}
            >
              {level}
            </button>
          ))}
        </div>
        <button type="submit" className="btn btn-primary w-full">Log Regret</button>
      </form>

      <div className="space-y-3">
        {regrets.map((regret, i) => (
          <div key={i} className="card">
            <div className="flex justify-between">
              <span className="font-semibold">{regret.description}</span>
              <span className="badge badge-red">Level {regret.regretLevel}</span>
            </div>
            <p className="text-sm mt-1">₹{regret.amount}</p>
          </div>
        ))}
        </div>
        </div>
      </div>
    </div>
  )
}
