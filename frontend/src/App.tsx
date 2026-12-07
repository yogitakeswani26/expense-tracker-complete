import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Income from './pages/Income'
import Budgets from './pages/Budgets'
import Analytics from './pages/Analytics'
import Subscriptions from './pages/Subscriptions'
import Goals from './pages/Goals'
import SavingsGoals from './pages/SavingsGoals'
import Challenges from './pages/Challenges'
import Mood from './pages/Mood'
import Diary from './pages/Diary'
import NoBuy from './pages/NoBuy'
import NoBuyList from './pages/NoBuyList'
import Regret from './pages/Regret'
import RegretTracker from './pages/RegretTracker'
import Health from './pages/Health'
import HealthScore from './pages/HealthScore'
import Transactions from './pages/Transactions'
import Profile from './pages/Profile'

// PaisaPilot Pages
import MoneyLeakDetector from './pages/MoneyLeakDetector'
import WeeklySummary from './pages/WeeklySummary'
import ExpenseComparison from './pages/ExpenseComparison'
import SpendingCalendar from './pages/SpendingCalendar'
import UdhaarTracker from './pages/UdhaarTracker'
import CustomCategories from './pages/CustomCategories'
import SmartInsights from './pages/SmartInsights'
import NeedsVsWants from './pages/NeedsVsWants'

function App() {
  const { hydrate, token, logout } = useAuthStore()

  useEffect(() => {
    // First: Restore auth state from localStorage
    hydrate()

    // Second: Validate token is still valid by pinging the API
    const validateToken = async () => {
      const currentToken = localStorage.getItem('token')
      if (!currentToken) return

      try {
        // Ping backend to verify token is valid
        const response = await fetch('https://expense-tracker-backend-2c6u.onrender.com/api/v1/auth/profile', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${currentToken}`,
            'Content-Type': 'application/json'
          }
        })

        // If token is invalid (401/403), logout user
        if (response.status === 401 || response.status === 403) {
          console.warn('Token validation failed, logging out')
          logout()
          window.location.href = '/login'
        }
      } catch (err) {
        // Network error is OK, don't logout
        console.debug('Token validation skipped (network error)')
      }
    }

    validateToken()
  }, [hydrate, logout])

  // Use token from store (checks localStorage) instead of isAuthenticated flag
  const isAuth = !!token

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={isAuth ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/transactions" element={isAuth ? <Transactions /> : <Navigate to="/login" />} />
        <Route path="/income" element={isAuth ? <Income /> : <Navigate to="/login" />} />
        <Route path="/budgets" element={isAuth ? <Budgets /> : <Navigate to="/login" />} />
        <Route path="/analytics" element={isAuth ? <Analytics /> : <Navigate to="/login" />} />
        <Route path="/subscriptions" element={isAuth ? <Subscriptions /> : <Navigate to="/login" />} />
        <Route path="/goals" element={isAuth ? <Goals /> : <Navigate to="/login" />} />
        <Route path="/savings-goals" element={isAuth ? <SavingsGoals /> : <Navigate to="/login" />} />
        <Route path="/challenges" element={isAuth ? <Challenges /> : <Navigate to="/login" />} />
        <Route path="/mood" element={isAuth ? <Mood /> : <Navigate to="/login" />} />
        <Route path="/diary" element={isAuth ? <Diary /> : <Navigate to="/login" />} />
        <Route path="/nobuy" element={isAuth ? <NoBuy /> : <Navigate to="/login" />} />
        <Route path="/nobuy-list" element={isAuth ? <NoBuyList /> : <Navigate to="/login" />} />
        <Route path="/regret" element={isAuth ? <Regret /> : <Navigate to="/login" />} />
        <Route path="/regret-tracker" element={isAuth ? <RegretTracker /> : <Navigate to="/login" />} />
        <Route path="/health" element={isAuth ? <Health /> : <Navigate to="/login" />} />
        <Route path="/health-score" element={isAuth ? <HealthScore /> : <Navigate to="/login" />} />
        <Route path="/profile" element={isAuth ? <Profile /> : <Navigate to="/login" />} />

        {/* PaisaPilot Routes */}
        <Route path="/money-leak" element={isAuth ? <MoneyLeakDetector /> : <Navigate to="/login" />} />
        <Route path="/weekly-summary" element={isAuth ? <WeeklySummary /> : <Navigate to="/login" />} />
        <Route path="/expense-comparison" element={isAuth ? <ExpenseComparison /> : <Navigate to="/login" />} />
        <Route path="/spending-calendar" element={isAuth ? <SpendingCalendar /> : <Navigate to="/login" />} />
        <Route path="/udhaar-tracker" element={isAuth ? <UdhaarTracker /> : <Navigate to="/login" />} />
        <Route path="/custom-categories" element={isAuth ? <CustomCategories /> : <Navigate to="/login" />} />
        <Route path="/smart-insights" element={isAuth ? <SmartInsights /> : <Navigate to="/login" />} />
        <Route path="/needs-vs-wants" element={isAuth ? <NeedsVsWants /> : <Navigate to="/login" />} />

        <Route path="/" element={<Navigate to={isAuth ? '/dashboard' : '/login'} />} />
      </Routes>
    </Router>
  )
}

export default App
