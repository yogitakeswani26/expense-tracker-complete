import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function Sidebar() {
  const navigate = useNavigate()
  const { logout } = useAuthStore()

  const items = [
    { icon: '📊', label: 'Dashboard', path: '/dashboard' },
    { icon: '💸', label: 'Transactions', path: '/analytics' },
    { icon: '💵', label: 'Income', path: '/income' },
    { icon: '📋', label: 'Budgets', path: '/budgets' },
    { icon: '🎯', label: 'Savings Goals', path: '/goals' },
    { icon: '📺', label: 'Subscriptions', path: '/subscriptions' },
    { icon: '🏆', label: 'Challenges', path: '/challenges' },
    { icon: '😊', label: 'Mood Tracker', path: '/mood' },
    { icon: '📔', label: 'Money Diary', path: '/diary' },
    { icon: '🛍️', label: 'No-Buy List', path: '/nobuy' },
    { icon: '😔', label: 'Regret Tracker', path: '/regret' },
    { icon: '💚', label: 'Health Score', path: '/health' },
  ]

  return (
    <div className="sidebar">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-purple mb-2">PaisaPilot</h1>
        <p className="text-xs text-gray-500">Track • Plan • Save</p>
      </div>

      {items.map((item) => (
        <div
          key={item.path}
          onClick={() => navigate(item.path)}
          className="sidebar-item cursor-pointer"
        >
          <span>{item.icon}</span>
          <span>{item.label}</span>
        </div>
      ))}

      <button
        onClick={() => {
          logout()
          navigate('/login')
        }}
        className="sidebar-item w-full text-left mt-auto text-red-400 hover:bg-red-900/20"
      >
        🚪 Logout
      </button>
    </div>
  )
}
