import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuthStore } from '../store/authStore'
import { udhaarAPI } from '../api/udhaarAPI'
import Toast from '../components/Toast'

interface UdhaarEntry {
  id: string
  person: string
  amount: number
  type: 'owe' | 'owed'
  date: string
  settled: boolean
}

export default function UdhaarTracker() {
  const navigate = useNavigate()
  const { token } = useAuthStore()
  const [udhaarList, setUdhaarList] = useState<UdhaarEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [newPerson, setNewPerson] = useState('')
  const [newAmount, setNewAmount] = useState('')
  const [newType, setNewType] = useState<'owe' | 'owed'>('owe')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!token) navigate('/login')
    else load()
  }, [token, navigate])

  const load = async () => {
    try {
      setLoading(true)
      const response = await udhaarAPI.getAll()
      if (Array.isArray(response?.udhaar)) {
        setUdhaarList(response.udhaar.map((entry: {
          id: string
          otherUserName: string
          amount: number
          type: 'owe' | 'owed'
          date: string
          settled: boolean
        }) => ({
          id: entry.id,
          person: entry.otherUserName,
          amount: Number(entry.amount),
          type: entry.type,
          date: entry.date,
          settled: entry.settled,
        })))
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load udhaar'
      console.error('Error loading udhaar:', error)
      setToast({ message, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleAddUdhaar = async () => {
    const amount = Number(newAmount)
    if (!newPerson.trim() || !Number.isFinite(amount) || amount <= 0) {
      setToast({ message: 'Enter a person name and a valid amount', type: 'error' })
      return
    }

    try {
      setSubmitting(true)
      await udhaarAPI.add(newType, newPerson.trim(), amount, `${newType === 'owe' ? 'Owe' : 'Owed'} to ${newPerson.trim()}`)
      setToast({ message: 'Udhaar added successfully', type: 'success' })
      setNewPerson('')
      setNewAmount('')
      await load()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add udhaar'
      setToast({ message, type: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleSettle = async (id: string) => {
    try {
      setSubmitting(true)
      await udhaarAPI.settle(id)
      setToast({ message: 'Udhaar settled successfully', type: 'success' })
      await load()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to settle udhaar'
      setToast({ message, type: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      setSubmitting(true)
      await udhaarAPI.delete(id)
      setToast({ message: 'Udhaar deleted successfully', type: 'success' })
      await load()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete udhaar'
      setToast({ message, type: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="app-sidebar-layout" style={{ display: 'flex', height: '100vh', backgroundColor: '#0f172a' }}>
        <Sidebar />
        <div className="app-sidebar-content" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #8b5cf6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }}></div>
        </div>
      </div>
    )
  }

  const oweList = udhaarList.filter(entry => entry.type === 'owe' && !entry.settled)
  const owedList = udhaarList.filter(entry => entry.type === 'owed' && !entry.settled)
  const settledList = udhaarList.filter(entry => entry.settled)

  const totalOwe = oweList.reduce((sum, entry) => sum + entry.amount, 0)
  const totalOwed = owedList.reduce((sum, entry) => sum + entry.amount, 0)
  const balance = totalOwed - totalOwe

  return (
    <div className="app-sidebar-layout" style={{ display: 'flex', backgroundColor: '#0f172a', minHeight: '100vh' }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar />
      <div className="app-sidebar-content" style={{ flex: 1, padding: '32px 40px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px', animation: 'fadeIn 0.6s ease-out' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>
            💳 Udhaar Tracker
          </h1>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>
            Track money you owe and money owed to you
          </p>
        </div>

        {/* Summary Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          {/* You Owe */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(239,68,68,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1.5px solid rgba(239,68,68,0.4)',
            borderRadius: '16px',
            padding: '20px',
            animation: 'slideIn 0.5s ease-out'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              You Owe
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: '#ef4444' }}>
              ₹{totalOwe.toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize: '12px', color: '#fca5a5', marginTop: '8px' }}>
              To {oweList.length} people
            </p>
          </div>

          {/* They Owe */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1.5px solid rgba(16,185,129,0.4)',
            borderRadius: '16px',
            padding: '20px',
            animation: 'slideIn 0.6s ease-out 0.1s backwards'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              They Owe You
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: '#10b981' }}>
              ₹{totalOwed.toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize: '12px', color: '#86efac', marginTop: '8px' }}>
              From {owedList.length} people
            </p>
          </div>

          {/* Net Balance */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(26,31,58,0.8) 100%)',
            border: '1.5px solid rgba(124,58,237,0.4)',
            borderRadius: '16px',
            padding: '20px',
            animation: 'slideIn 0.6s ease-out 0.2s backwards'
          }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
              Net Balance
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', color: balance > 0 ? '#10b981' : balance < 0 ? '#ef4444' : '#94a3b8' }}>
              {balance > 0 ? '+' : ''} ₹{Math.abs(balance).toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize: '12px', color: balance > 0 ? '#86efac' : balance < 0 ? '#fca5a5' : '#94a3b8', marginTop: '8px' }}>
              {balance > 0 ? '✓ You are owed' : balance < 0 ? '⚠ You owe' : 'Balanced'}
            </p>
          </div>
        </div>

        {/* Add New Udhaar Form */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(26,31,58,0.8) 0%, rgba(124,58,237,0.08) 100%)',
          border: '1px solid rgba(124,58,237,0.2)',
          borderRadius: '20px',
          padding: '28px',
          marginBottom: '32px',
          backdropFilter: 'blur(10px)',
          animation: 'slideIn 0.6s ease-out 0.3s backwards'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px' }}>
            Add New Udhaar
          </h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '12px',
            alignItems: 'end'
          }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#f1f5f9', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '6px' }}>
                Person Name
              </label>
              <input
                type="text"
                value={newPerson}
                onChange={(e) => setNewPerson(e.target.value)}
                placeholder="Name"
                style={{
                  width: '100%',
                  background: 'rgba(26,31,58,0.8)',
                  border: '1px solid rgba(124,58,237,0.3)',
                  borderRadius: '10px',
                  padding: '10px',
                  color: '#f1f5f9',
                  fontSize: '14px',
                  transition: 'all 0.3s'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#f1f5f9', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '6px' }}>
                Amount
              </label>
              <input
                type="number"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                placeholder="₹"
                style={{
                  width: '100%',
                  background: 'rgba(26,31,58,0.8)',
                  border: '1px solid rgba(124,58,237,0.3)',
                  borderRadius: '10px',
                  padding: '10px',
                  color: '#f1f5f9',
                  fontSize: '14px',
                  transition: 'all 0.3s'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#f1f5f9', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '6px' }}>
                Type
              </label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as 'owe' | 'owed')}
                style={{
                  width: '100%',
                  background: 'rgba(26,31,58,0.8)',
                  border: '1px solid rgba(124,58,237,0.3)',
                  borderRadius: '10px',
                  padding: '10px',
                  color: '#f1f5f9',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                <option value="owe">I Owe</option>
                <option value="owed">They Owe Me</option>
              </select>
            </div>

            <button
              onClick={handleAddUdhaar}
              disabled={submitting}
              style={{
                background: submitting ? 'rgba(124,58,237,0.3)' : 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 20px',
                color: 'white',
                fontWeight: '600',
                cursor: submitting ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s',
                whiteSpace: 'nowrap',
                opacity: submitting ? 0.6 : 1
              }}
              onMouseEnter={(e) => {
                if (!submitting) {
                  (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'
                }
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
              }}
            >
              {submitting ? 'Adding...' : '+ Add'}
            </button>
          </div>
        </div>

        {/* You Owe Section */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#ef4444', marginBottom: '16px' }}>
            💸 You Owe ({oweList.length})
          </h3>
          {oweList.length > 0 ? (
            <div style={{
              display: 'grid',
              gap: '12px'
            }}>
              {oweList.map((entry, idx) => (
                <div
                  key={entry.id}
                  style={{
                    background: 'linear-gradient(135deg, rgba(239,68,68,0.1) 0%, rgba(26,31,58,0.8) 100%)',
                    border: '1px solid rgba(239,68,68,0.3)',
                    borderRadius: '14px',
                    padding: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    animation: `slideIn 0.5s ease-out ${idx * 0.05}s backwards`,
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = '#ef4444'
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(239,68,68,0.3)'
                  }}
                >
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9', marginBottom: '4px' }}>
                      {entry.person}
                    </p>
                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {new Date(entry.date).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <p style={{ fontSize: '18px', fontWeight: '700', color: '#ef4444', minWidth: '80px', textAlign: 'right' }}>
                      ₹{entry.amount}
                    </p>
                    <button
                      onClick={() => handleSettle(entry.id)}
                      style={{
                        background: 'rgba(16,185,129,0.2)',
                        border: '1px solid #10b981',
                        borderRadius: '8px',
                        padding: '6px 12px',
                        color: '#10b981',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s'
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(16,185,129,0.3)'
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(16,185,129,0.2)'
                      }}
                    >
                      Settle
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              background: 'rgba(16,185,129,0.1)',
              border: '1px solid rgba(16,185,129,0.3)',
              borderRadius: '14px',
              padding: '24px',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '14px', color: '#86efac', fontWeight: '600' }}>✓ You don't owe anyone!</p>
            </div>
          )}
        </div>

        {/* They Owe You Section */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#10b981', marginBottom: '16px' }}>
            💰 They Owe You ({owedList.length})
          </h3>
          {owedList.length > 0 ? (
            <div style={{
              display: 'grid',
              gap: '12px'
            }}>
              {owedList.map((entry, idx) => (
                <div
                  key={entry.id}
                  style={{
                    background: 'linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(26,31,58,0.8) 100%)',
                    border: '1px solid rgba(16,185,129,0.3)',
                    borderRadius: '14px',
                    padding: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    animation: `slideIn 0.5s ease-out ${idx * 0.05}s backwards`,
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = '#10b981'
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                    ;(e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(16,185,129,0.3)'
                  }}
                >
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9', marginBottom: '4px' }}>
                      {entry.person}
                    </p>
                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {new Date(entry.date).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <p style={{ fontSize: '18px', fontWeight: '700', color: '#10b981', minWidth: '80px', textAlign: 'right' }}>
                      ₹{entry.amount}
                    </p>
                    <button
                      onClick={() => handleSettle(entry.id)}
                      style={{
                        background: 'rgba(124,58,237,0.2)',
                        border: '1px solid #7c3aed',
                        borderRadius: '8px',
                        padding: '6px 12px',
                        color: '#7c3aed',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s'
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.3)'
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.2)'
                      }}
                    >
                      Received
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '14px',
              padding: '24px',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '14px', color: '#fca5a5', fontWeight: '600' }}>No one owes you anything</p>
            </div>
          )}
        </div>

        {/* Settled Section */}
        {settledList.length > 0 && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#94a3b8', marginBottom: '12px' }}>
              ✓ Settled ({settledList.length})
            </h3>
            <div style={{
              display: 'grid',
              gap: '8px'
            }}>
              {settledList.map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    background: 'rgba(124,58,237,0.05)',
                    border: '1px solid rgba(124,58,237,0.2)',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    opacity: 0.6
                  }}
                >
                  <div>
                    <p style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', marginBottom: '2px', textDecoration: 'line-through' }}>
                      {entry.person} - ₹{entry.amount}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    style={{
                      background: 'transparent',
                      border: '1px solid rgba(239,68,68,0.5)',
                      borderRadius: '6px',
                      padding: '4px 8px',
                      color: '#ef4444',
                      fontSize: '11px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s'
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.1)'
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        select {
          font-family: 'Inter', sans-serif;
        }
        select option {
          background: #1a1f3a;
          color: #f1f5f9;
        }
      `}</style>
    </div>
  )
}
