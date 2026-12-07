import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuthStore()

  const items = [
    { icon: '📊', label: 'Dashboard', path: '/dashboard' },
    { icon: '💸', label: 'Transactions', path: '/transactions' },
    { icon: '💵', label: 'Income', path: '/income' },
    { icon: '📋', label: 'Budgets', path: '/budgets' },
    { icon: '📈', label: 'Analytics', path: '/analytics' },
    { icon: '🎯', label: 'Savings Goals', path: '/savings-goals' },
    { icon: '📺', label: 'Subscriptions', path: '/subscriptions' },

    // PaisaPilot Features
    { icon: '💧', label: 'Money Leak', path: '/money-leak' },
    { icon: '📅', label: 'Weekly Summary', path: '/weekly-summary' },
    { icon: '📊', label: 'Expense Comparison', path: '/expense-comparison' },
    { icon: '🗓️', label: 'Spending Calendar', path: '/spending-calendar' },
    { icon: '💳', label: 'Udhaar Tracker', path: '/udhaar-tracker' },
    { icon: '🏷️', label: 'Custom Categories', path: '/custom-categories' },
    { icon: '💡', label: 'Smart Insights', path: '/smart-insights' },
    { icon: '⚖️', label: 'Needs vs Wants', path: '/needs-vs-wants' },

    // Wellness Features
    { icon: '🏆', label: 'Challenges', path: '/challenges' },
    { icon: '😊', label: 'Mood Tracker', path: '/mood' },
    { icon: '📔', label: 'Money Diary', path: '/diary' },
    { icon: '🛍️', label: 'No-Buy List', path: '/nobuy' },
    { icon: '😔', label: 'Regret Tracker', path: '/regret' },
    { icon: '💚', label: 'Health Score', path: '/health-score' },
  ]

  return (
    <div className="sidebar">
      <div className="sidebar-header mb-8">
        <h1 className="sidebar-title">PaisaPilot</h1>
        <p className="sidebar-tagline">Track • Plan • Save</p>
      </div>

      <nav className="sidebar-nav">
        {items.map((item) => (
          <div
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`sidebar-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </div>
        ))}
      </nav>

      <button
        onClick={() => {
          logout()
          navigate('/login')
        }}
        className="sidebar-item sidebar-logout mt-auto w-full text-left"
      >
        <span className="sidebar-icon">🚪</span>
        <span className="sidebar-label">Logout</span>
      </button>
    </div>
  )
}
