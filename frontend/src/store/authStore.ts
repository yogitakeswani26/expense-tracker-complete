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
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  familyId: localStorage.getItem('familyId'),
  isAuthenticated: !!localStorage.getItem('token'),

  setUser: (user) => {
    set({ user })
    if (user.familyId) localStorage.setItem('familyId', user.familyId)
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
}))

export const getToken = () => useAuthStore.getState().token || localStorage.getItem('token')
