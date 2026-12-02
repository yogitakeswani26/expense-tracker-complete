import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { authAPI } from '../api/auth'
import { useAuthStore } from '../store/authStore'

export default function Profile() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '',
    age: '',
    phone: '',
    occupation: '',
    monthlyIncome: '',
    address: '',
    city: '',
    country: '',
  })

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
    else loadProfile()
  }, [isAuthenticated, navigate])

  const loadProfile = async () => {
    setLoading(true)
    try {
      const res: any = await authAPI.getProfile()
      const userData = res.user || res
      setProfile(userData)
      setForm({
        name: userData.name || '',
        age: userData.age || '',
        phone: userData.phone || '',
        occupation: userData.occupation || '',
        monthlyIncome: userData.monthlyIncome || '',
        address: userData.address || '',
        city: userData.city || '',
        country: userData.country || '',
      })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!form.name.trim()) {
      alert('⚠️ Name is required')
      return
    }
    if (!form.phone.trim()) {
      alert('⚠️ Phone number is required')
      return
    }
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ''))) {
      alert('⚠️ Phone must be 10 digits')
      return
    }
    if (!form.occupation.trim()) {
      alert('⚠️ Occupation is required')
      return
    }
    if (!form.monthlyIncome) {
      alert('⚠️ Monthly income is required')
      return
    }
    if (parseInt(form.monthlyIncome) <= 0) {
      alert('⚠️ Monthly income must be greater than 0')
      return
    }
    if (form.age && (parseInt(form.age) < 13 || parseInt(form.age) > 120)) {
      alert('⚠️ Age must be between 13 and 120')
      return
    }

    setSaving(true)
    try {
      const res = await authAPI.updateProfile(form)
      const userData = res.user || res
      setProfile(userData)
      setEditing(false)
      alert('✅ Profile updated successfully!')
    } catch (err: any) {
      alert(`❌ Error: ${err.response?.data?.error || err.message}`)
    } finally {
      setSaving(false)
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
        <div style={{ padding: '32px', maxWidth: '1000px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>👤 My Profile</h1>
              <p style={{ color: '#9ca3af' }}>Manage your personal and financial information</p>
            </div>
            <button onClick={() => setEditing(!editing)} style={{ padding: '10px 20px', background: editing ? '#dc2626' : '#7c3aed', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
              {editing ? '✕ Cancel' : '✏️ Edit'}
            </button>
          </div>

          {/* Profile Status */}
          <div style={{ background: profile?.profileComplete ? 'linear-gradient(135deg, rgba(16,185,129,0.4) 0%, rgba(5,150,105,0.1) 100%)' : 'linear-gradient(135deg, rgba(245,158,11,0.4) 0%, rgba(217,119,6,0.1) 100%)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '16px', marginBottom: '32px' }}>
            <p style={{ color: profile?.profileComplete ? '#86efac' : '#fcd34d', fontWeight: '600' }}>
              {profile?.profileComplete ? '✅ Profile Complete' : '⚠️ Profile Incomplete - Please fill in all fields'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
              {/* Name */}
              <div>
                <label style={{ display: 'block', color: '#d1d5db', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Full Name *</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} disabled={!editing} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px', cursor: editing ? 'text' : 'default' }} required />
              </div>

              {/* Age */}
              <div>
                <label style={{ display: 'block', color: '#d1d5db', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Age</label>
                <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} disabled={!editing} min="13" max="120" style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }} />
              </div>

              {/* Phone */}
              <div>
                <label style={{ display: 'block', color: '#d1d5db', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Phone *</label>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} disabled={!editing} pattern="[0-9]{10}" style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }} required />
              </div>

              {/* Occupation */}
              <div>
                <label style={{ display: 'block', color: '#d1d5db', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Occupation *</label>
                <input type="text" value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} disabled={!editing} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }} required />
              </div>

              {/* Monthly Income */}
              <div>
                <label style={{ display: 'block', color: '#d1d5db', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Monthly Income (₹) *</label>
                <input type="number" value={form.monthlyIncome} onChange={(e) => setForm({ ...form, monthlyIncome: e.target.value })} disabled={!editing} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }} required />
              </div>

              {/* City */}
              <div>
                <label style={{ display: 'block', color: '#d1d5db', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>City</label>
                <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} disabled={!editing} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }} />
              </div>
            </div>

            {/* Address */}
            <div>
              <label style={{ display: 'block', color: '#d1d5db', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Address</label>
              <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} disabled={!editing} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px', resize: 'none', minHeight: '80px' }} />
            </div>

            {/* Country */}
            <div>
              <label style={{ display: 'block', color: '#d1d5db', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Country</label>
              <input type="text" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} disabled={!editing} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#ffffff', outline: 'none', fontSize: '14px' }} />
            </div>

            {/* Email (Read-only) */}
            <div>
              <label style={{ display: 'block', color: '#d1d5db', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Email</label>
              <input type="email" value={profile?.email || ''} disabled style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#9ca3af', outline: 'none', fontSize: '14px' }} />
            </div>

            {editing && (
              <button type="submit" disabled={saving} style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)', color: '#ffffff', fontWeight: 'bold', borderRadius: '8px', border: 'none', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.6 : 1 }}>
                {saving ? '💾 Saving...' : '✅ Save Changes'}
              </button>
            )}
          </form>

          <div style={{ marginTop: '48px', padding: '20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}>
            <p style={{ color: '#9ca3af', fontSize: '12px' }}>* Required fields. Your profile must be complete to unlock all features and personalized insights.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
