import { useEffect, useState } from 'react'
import { moodAPI } from '../api/challenges'

export default function Mood() {
  const [stats, setStats] = useState<any>(null)
  const [form, setForm] = useState({ mood: 'happy', amount: '', category: 'food' })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const res = await moodAPI.getStats()
      setStats(res.stats)
    } catch (err) {
      console.error(err)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await moodAPI.add(form.mood, parseFloat(form.amount), form.category)
      setForm({ mood: 'happy', amount: '', category: 'food' })
      await loadStats()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="card animate-fadeIn">
      <h2 className="text-2xl font-bold mb-6">😊 Money Mood Tracker</h2>

      {stats && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="stat-card">Happy: {stats.moodBreakdown.happy}</div>
          <div className="stat-card">Calm: {stats.moodBreakdown.calm}</div>
          <div className="stat-card">Stressed: {stats.moodBreakdown.stressed}</div>
          <div className="stat-card">Bored: {stats.moodBreakdown.bored}</div>
        </div>
      )}

      <form onSubmit={handleAdd} className="card space-y-4">
        <select value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })}>
          <option value="happy">😊 Happy</option>
          <option value="calm">😌 Calm</option>
          <option value="stressed">😰 Stressed</option>
          <option value="bored">😑 Bored</option>
        </select>
        <input type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="food">Food</option>
          <option value="shopping">Shopping</option>
          <option value="entertainment">Entertainment</option>
        </select>
        <button type="submit" className="btn btn-primary w-full">Log Mood</button>
      </form>
    </div>
  )
}
