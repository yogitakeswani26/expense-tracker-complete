import { create } from 'zustand'
import type { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  familyId: string | null
  isAuthenticated: boolean
  setUser: (user: User) => void
  setToken: (token: string) => void
  setFamilyId: (familyId: string) => void
  logout: () => void
  hydrate: () => void
}

// Get values from localStorage safely
const getInitialToken = () => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

const getInitialFamilyId = () => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('familyId')
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: getInitialToken(),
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

  setFamilyId: (familyId) => {
    localStorage.setItem('familyId', familyId)
    set({ familyId })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('familyId')
    set({ user: null, token: null, familyId: null, isAuthenticated: false })
  },

  hydrate: () => {
    const token = localStorage.getItem('token')
    const familyId = localStorage.getItem('familyId')
    set({
      token,
      familyId,
      isAuthenticated: !!token,
    })
  },
}))

export const getToken = () => useAuthStore.getState().token || localStorage.getItem('token')
