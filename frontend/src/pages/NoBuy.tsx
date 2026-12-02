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
        <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>🛍️ No-Buy List</h1>
            <p style={{ color: '#9ca3af' }}>Resist temptation, save money, build discipline</p>
          </div>

          {/* Stats Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
            {[
              { icon: '💰', label: 'Money Avoided', value: `₹${(saved as number).toLocaleString()}`, gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
              { icon: '🛍️', label: 'Total Items', value: items.length, gradient: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)' },
              { icon: '📅', label: 'Avg Days Resisted', value: items.length > 0 ? Math.round(items.reduce((sum, i) => sum + (i.daysAvoided || 0), 0) / items.length) : 0, gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)' },
              { icon: '⭐', label: 'High Priority', value: items.filter((i) => i.priority === 'high').length, gradient: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)' },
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
            <h2 style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '16px' }}>➕ Add Item to No-Buy List</h2>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }} required />
              <input type="number" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }} required />
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }}>
                <option value="low">🟢 Low Priority</option>
                <option value="medium">🟡 Medium Priority</option>
                <option value="high">🔴 High Priority</option>
              </select>
              <button type="submit" style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)', color: '#ffffff', fontWeight: 'bold', borderRadius: '8px', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)' }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}>✨ Add to List</button>
            </form>
          </div>

          {/* Items List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {items.length === 0 && <p style={{ color: '#9ca3af', textAlign: 'center', paddingTop: '32px' }}>No items yet. Start your no-buy journey! 🎯</p>}
            {items.map((item) => (
              <div key={item._id} style={{ background: 'rgba(30,30,50,0.6)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s' }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(126,34,206,0.5)' }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ color: '#ffffff', fontWeight: '600', marginBottom: '4px' }}>{item.name}</p>
                  <p style={{ fontSize: '12px', color: '#9ca3af' }}>₹{parseFloat(item.price).toLocaleString()} • Resisted for {item.daysAvoided || 0} days</p>
                </div>
                <button onClick={() => handleRemove(item._id)} style={{ padding: '8px 16px', backgroundColor: 'rgba(239,68,68,0.2)', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', transition: 'all 0.2s' }} onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.3)' }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.2)' }}>Remove</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
