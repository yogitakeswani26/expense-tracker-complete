import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '../store/authStore'

const configuredApiUrl = import.meta.env.VITE_API_URL
export const API_BASE_URL = (configuredApiUrl || 'https://expense-tracker-backend-2c6u.onrender.com/api/v1').replace(/\/$/, '')

// Debug logging
console.log('✅ FINAL API URL:', API_BASE_URL)
console.log('🌍 Deployment:', window.location.hostname)

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

type RetriableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean }
let refreshRequest: Promise<string> | null = null

// Add token to requests
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle auth errors globally
client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetriableRequestConfig | undefined
    const isAuthEndpoint = /\/auth\/(login|signup|refresh)$/.test(request?.url || '')
    if (error.response?.status !== 401 || !request || isAuthEndpoint) {
      return Promise.reject(error)
    }

    if (request._retry) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
      return Promise.reject(error)
    }

    const refreshToken = useAuthStore.getState().refreshToken || localStorage.getItem('refreshToken')
    if (!refreshToken) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
      return Promise.reject(error)
    }

    request._retry = true
    try {
      if (!refreshRequest) {
        refreshRequest = axios
          .post(`${API_BASE_URL}/auth/refresh`, { refreshToken })
          .then(({ data }) => {
            if (typeof data.accessToken !== 'string' || !data.accessToken) {
              throw new Error('Refresh response did not contain an access token')
            }
            useAuthStore.getState().setToken(data.accessToken)
            return data.accessToken
          })
          .finally(() => {
            refreshRequest = null
          })
      }

      const accessToken = await refreshRequest
      request.headers.Authorization = `Bearer ${accessToken}`
      return client(request)
    } catch (refreshError) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
      return Promise.reject(refreshError)
    }
  }
)

export default client
