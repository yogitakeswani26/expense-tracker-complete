import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { goalsAPI } from '../api/goals'

export default function Goals() {
  const [goals, setGoals] = useState<any[]>([])
  const [form, setForm] = useState({ name: '', targetAmount: '', targetDate: '' })

  useEffect(() => {
    loadGoals()
  }, [])

  const loadGoals = async () => {
    try {
      const res = await goalsAPI.getAll()
      setGoals(res.goals || [])
    } catch (err) {
      console.error(err)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await goalsAPI.create({
        name: form.name,
        targetAmount: parseFloat(form.targetAmount),
        targetDate: new Date(form.targetDate),
      })
      setForm({ name: '', targetAmount: '', targetDate: '' })
      await loadGoals()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div className="card animate-fadeIn">
      <h2 className="text-2xl font-bold mb-6">🎯 Savings Goals</h2>

      <form onSubmit={handleAdd} className="card mb-6 space-y-4">
        <input placeholder="Goal name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Target amount" type="number" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} required />
        <input type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} required />
        <button type="submit" className="btn btn-primary w-full">Add Goal</button>
      </form>

      <div className="space-y-4">
        {goals.map((goal) => (
          <div key={goal._id} className="card">
            <div className="flex justify-between mb-3">
              <span className="font-semibold">{goal.name}</span>
              <span className="badge badge-purple">{((goal.currentAmount / goal.targetAmount) * 100).toFixed(0)}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)}%` }}></div>
            </div>
            <p className="text-sm text-gray-400 mt-2">₹{goal.currentAmount} / ₹{goal.targetAmount}</p>
          </div>
        ))}
      </div>
        </div>
      </div>
    </div>
  )
}
