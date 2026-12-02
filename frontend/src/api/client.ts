import axios from 'axios'

// Smart API URL configuration
const getApiBaseUrl = () => {
  // Environment variable (highest priority)
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL
  }

  // Development environment
  if (import.meta.env.DEV) {
    return 'http://localhost:3001/api/v1'
  }

  // Production environment - detect backend from frontend URL
  const hostname = window.location.hostname

  // Vercel production URLs
  if (hostname.includes('vercel.app')) {
    return 'https://expense-tracker-backend-2c6u.onrender.com/api/v1'
  }

  // Local production testing
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:3001/api/v1'
  }

  // Default fallback
  return 'https://expense-tracker-backend-2c6u.onrender.com/api/v1'
}

export const API_BASE_URL = getApiBaseUrl()

// Debug: Log which API URL is being used
console.log('🔗 API Base URL:', API_BASE_URL)
console.log('🌍 Environment:', import.meta.env.MODE)
console.log('🖥️ Hostname:', window.location.hostname)

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default client
