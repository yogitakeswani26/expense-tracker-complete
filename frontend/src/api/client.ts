import axios from 'axios'

// DIRECT API URL - No detection, no caching issues
// Updated: 2026-12-02 12:50 (force cache bust)
export const API_BASE_URL = 'https://expense-tracker-backend-2c6u.onrender.com/api/v1'

// Debug logging
console.log('✅ FINAL API URL:', API_BASE_URL)
console.log('🌍 Deployment:', window.location.hostname)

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
