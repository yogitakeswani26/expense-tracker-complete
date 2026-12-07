import { create } from 'zustand'
import type { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  familyId: string | null
  isAuthenticated: boolean
  setUser: (user: User) => void
  setToken: (token: string) => void
  setRefreshToken: (token: string) => void
  setFamilyId: (familyId: string) => void
  logout: () => void
  hydrate: () => void
}

// Get values from localStorage safely
const getInitialToken = () => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

const getInitialRefreshToken = () => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('refreshToken')
}

const getInitialFamilyId = () => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('familyId')
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: getInitialToken(),
  refreshToken: getInitialRefreshToken(),
  familyId: getInitialFamilyId(),
  isAuthenticated: !!getInitialToken(),

  setUser: (user) => {
    const familyId = user.familyId || null
    if (familyId) localStorage.setItem('familyId', familyId)
    else localStorage.removeItem('familyId')
    set({ user, familyId })
  },

  setToken: (token) => {
    localStorage.setItem('token', token)
    set({ token, isAuthenticated: true })
  },

  setRefreshToken: (refreshToken) => {
    localStorage.setItem('refreshToken', refreshToken)
    set({ refreshToken })
  },

  setFamilyId: (familyId) => {
    localStorage.setItem('familyId', familyId)
    set({ familyId })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('familyId')
    set({ user: null, token: null, refreshToken: null, familyId: null, isAuthenticated: false })
  },

  hydrate: () => {
    const token = localStorage.getItem('token')
    const refreshToken = localStorage.getItem('refreshToken')
    const familyId = localStorage.getItem('familyId')
    set({
      token,
      refreshToken,
      familyId,
      isAuthenticated: !!token,
    })
  },
}))

export const getToken = () => useAuthStore.getState().token || localStorage.getItem('token')
