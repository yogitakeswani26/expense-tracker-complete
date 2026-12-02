import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { nobuyAPI } from '../api/nobuy'

export default function NoBuy() {
  const [items, setItems] = useState<any[]>([])
  const [saved, setSaved] = useState(0)
  const [form, setForm] = useState({ name: '', price: '', category: 'shopping', priority: 'medium' })

  useEffect(() => {
    loadItems()
  }, [])

  const loadItems = async () => {
    try {
      const res = await nobuyAPI.getAll()
      setItems(res.items || [])
      setSaved(res.moneySaved || 0)
    } catch (err) {
      console.error(err)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await nobuyAPI.add(form.name, parseFloat(form.price), form.category, form.priority)
      setForm({ name: '', price: '', category: 'shopping', priority: 'medium' })
      await loadItems()
    } catch (err) {
      console.error(err)
    }
  }

  const handleRemove = async (id: string) => {
    try {
      await nobuyAPI.remove(id)
      await loadItems()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#0a0e27', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div className="card animate-fadeIn">
      <h2 className="text-2xl font-bold mb-6">🛍️ No-Buy List</h2>

      <div className="stat-card mb-6">
        <span className="stat-label">Money Avoided</span>
        <div className="stat-value">₹{saved.toLocaleString()}</div>
      </div>

      <form onSubmit={handleAdd} className="card mb-6 space-y-4">
        <input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
        <button type="submit" className="btn btn-primary w-full">Add Item</button>
      </form>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item._id} className="card flex justify-between items-center">
            <div className="flex-1">
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-gray-400">₹{item.price} • Avoided for {item.daysAvoided} days</p>
            </div>
            <button onClick={() => handleRemove(item._id)} className="btn btn-secondary btn-sm">Remove</button>
          </div>
        ))}
        </div>
      </div>
    </div>
    </div>
  )
}
