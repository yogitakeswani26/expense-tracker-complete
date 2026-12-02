import axios from 'axios'

// Render backend URL - force update
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://expense-tracker-backend-2c6u.onrender.com/api/v1'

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
