import { useEffect, useState } from 'react'
import { subscriptionsAPI } from '../api/subscriptions'
import { useAuthStore } from '../store/authStore'

export default function Subscriptions() {
  const { isAuthenticated } = useAuthStore()
  const [subs, setSubs] = useState<any[]>([])
  const [monthly, setMonthly] = useState(0)
  const [yearly, setYearly] = useState(0)
  const [form, setForm] = useState({ name: '', amount: '', category: 'entertainment', frequency: 'monthly' })

  useEffect(() => {
    if (!isAuthenticated) return
    loadSubs()
  }, [isAuthenticated])

  const loadSubs = async () => {
    try {
      const res = await subscriptionsAPI.getAll()
      setSubs(res.subscriptions || [])
      setMonthly(res.monthlyCost || 0)
      setYearly(res.yearlyCost || 0)
    } catch (err: any) {
      console.error(err)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await subscriptionsAPI.create({
        name: form.name,
        amount: parseFloat(form.amount),
        category: form.category,
        frequency: form.frequency,
        nextBillingDate: new Date(),
      })
      setForm({ name: '', amount: '', category: 'entertainment', frequency: 'monthly' })
      await loadSubs()
    } catch (err: any) {
      console.error(err)
    }
  }

  const handleCancel = async (id: string) => {
    try {
      await subscriptionsAPI.cancel(id)
      await loadSubs()
    } catch (err: any) {
      console.error(err)
    }
  }

  return (
    <div className="card animate-fadeIn">
      <h2 className="text-2xl font-bold mb-6">📺 Subscriptions</h2>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="stat-card">
          <div className="stat-label">Monthly Cost</div>
          <div className="stat-value">₹{monthly.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Yearly Cost</div>
          <div className="stat-value">₹{yearly.toLocaleString()}</div>
        </div>
      </div>

      <form onSubmit={handleAdd} className="card mb-6 space-y-4">
        <input
          type="text"
          placeholder="Name (Netflix, Spotify...)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Amount"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          required
        />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="entertainment">Entertainment</option>
          <option value="productivity">Productivity</option>
          <option value="health">Health</option>
          <option value="other">Other</option>
        </select>
        <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
          <option value="weekly">Weekly</option>
        </select>
        <button type="submit" className="btn btn-primary w-full">Add Subscription</button>
      </form>

      <div className="space-y-3">
        {subs.map((sub) => (
          <div key={sub._id} className="card flex justify-between items-center">
            <div>
              <p className="font-semibold">{sub.name}</p>
              <p className="text-sm text-gray-400">{sub.category} • {sub.frequency}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-bold">₹{sub.amount}</span>
              <button onClick={() => handleCancel(sub._id)} className="btn btn-secondary btn-sm">Cancel</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
