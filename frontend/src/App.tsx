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

function App() {
  const { isAuthenticated, hydrate } = useAuthStore()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/transactions" element={isAuthenticated ? <Transactions /> : <Navigate to="/login" />} />
        <Route path="/income" element={isAuthenticated ? <Income /> : <Navigate to="/login" />} />
        <Route path="/budgets" element={isAuthenticated ? <Budgets /> : <Navigate to="/login" />} />
        <Route path="/analytics" element={isAuthenticated ? <Analytics /> : <Navigate to="/login" />} />
        <Route path="/subscriptions" element={isAuthenticated ? <Subscriptions /> : <Navigate to="/login" />} />
        <Route path="/goals" element={isAuthenticated ? <Goals /> : <Navigate to="/login" />} />
        <Route path="/savings-goals" element={isAuthenticated ? <SavingsGoals /> : <Navigate to="/login" />} />
        <Route path="/challenges" element={isAuthenticated ? <Challenges /> : <Navigate to="/login" />} />
        <Route path="/mood" element={isAuthenticated ? <Mood /> : <Navigate to="/login" />} />
        <Route path="/diary" element={isAuthenticated ? <Diary /> : <Navigate to="/login" />} />
        <Route path="/nobuy" element={isAuthenticated ? <NoBuy /> : <Navigate to="/login" />} />
        <Route path="/nobuy-list" element={isAuthenticated ? <NoBuyList /> : <Navigate to="/login" />} />
        <Route path="/regret" element={isAuthenticated ? <Regret /> : <Navigate to="/login" />} />
        <Route path="/regret-tracker" element={isAuthenticated ? <RegretTracker /> : <Navigate to="/login" />} />
        <Route path="/health" element={isAuthenticated ? <Health /> : <Navigate to="/login" />} />
        <Route path="/health-score" element={isAuthenticated ? <HealthScore /> : <Navigate to="/login" />} />
        <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} />} />
      </Routes>
    </Router>
  )
}

export default App
