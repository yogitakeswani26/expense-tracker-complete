import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../api/auth'
import { useAuthStore } from '../store/authStore'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const setToken = useAuthStore((s) => s.setToken)
  const setRefreshToken = useAuthStore((s) => s.setRefreshToken)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Client-side validation
    const normalizedEmail = email.trim()
    const normalizedName = name.trim()

    if (!normalizedEmail) {
      setError('Email is required')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email')
      return
    }
    if (!password) {
      setError('Password is required')
      return
    }
    if (isSignup && password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    if (isSignup && !/[A-Z]/.test(password)) {
      setError('Password must include at least one uppercase letter')
      return
    }
    if (isSignup && !/[0-9]/.test(password)) {
      setError('Password must include at least one number')
      return
    }
    if (isSignup && normalizedName.length < 2) {
      setError('Name must be at least 2 characters')
      return
    }

    setLoading(true)

    try {
      const data = isSignup
        ? await authAPI.signup(normalizedEmail, password, normalizedName)
        : await authAPI.login(normalizedEmail, password)

      if (data.success && data.accessToken) {
        setToken(data.accessToken)
        if (data.refreshToken) setRefreshToken(data.refreshToken)
        if (data.user) {
          useAuthStore.getState().setUser(data.user)
        }
        navigate('/dashboard')
      } else {
        setError(data.error || 'Authentication failed')
      }
    } catch (err: unknown) {
      const apiError = err as {
        response?: { data?: { error?: string; details?: Array<{ message?: string }> } }
        message?: string
      }
      const validationDetails = apiError.response?.data?.details
        ?.map((detail) => detail.message)
        .filter((message): message is string => Boolean(message))
        .join(', ')
      setError(
        validationDetails ||
        apiError.response?.data?.error ||
        apiError.message ||
        'Connection error. Try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      {/* Animated Background */}
      <div className="login-bg-blur blur-1"></div>
      <div className="login-bg-blur blur-2"></div>
      <div className="login-bg-blur blur-3"></div>

      {/* Card */}
      <div className="login-card">
        {/* Header */}
        <div className="login-header">
          <div className="login-logo">
            <div className="logo-circle">💰</div>
          </div>
          <h1 className="login-title">PaisaPilot</h1>
          <p className="login-subtitle">Master Your Finances</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="login-form">
          {isSignup && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input"
                placeholder="Enter your name"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              placeholder="your@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              placeholder="Min 8 characters"
              required
            />
          </div>

          {error && (
            <div className="form-error">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="login-btn"
          >
            {loading ? '⏳ Processing...' : isSignup ? '✨ Create Account' : '🚀 Sign In'}
          </button>
        </form>

        {/* Toggle Auth Mode */}
        <div className="login-toggle">
          <p className="toggle-text">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}
          </p>
          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup)
              setError('')
            }}
            className="toggle-btn"
          >
            {isSignup ? 'Sign In Instead' : 'Create New Account'}
          </button>
        </div>

        {/* Footer */}
        <div className="login-footer">
          <p>{isSignup ? '🎉 Join thousands tracking their finances' : '💡 Take control of your money'}</p>
        </div>
      </div>
    </div>
  )
}
