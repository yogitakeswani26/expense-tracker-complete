import client from './client'
import type { User } from '../types'

export const authAPI = {
  signup: async (email: string, password: string, name: string) => {
    const response = await client.post('/auth/signup', { email, password, name })
    return response.data
  },

  login: async (email: string, password: string) => {
    const response = await client.post('/auth/login', { email, password })
    return response.data
  },

  getProfile: async (): Promise<{ success: boolean; user: User }> => {
    const response = await client.get('/auth/profile')
    return response.data
  },

  updateProfile: async (profileData: any) => {
    const response = await client.put('/auth/profile', profileData)
    return response.data
  },

  logout: () => {
    localStorage.removeItem('token')
  },
}
