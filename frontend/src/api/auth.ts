import client from './client'
import type { User } from '../types'

export const authAPI = {
  signup: async (email: string, password: string, name: string) => {
    const response = await client.post('/v1/auth/signup', { email, password, name })
    return response.data
  },

  login: async (email: string, password: string) => {
    const response = await client.post('/v1/auth/login', { email, password })
    return response.data
  },

  getProfile: async (): Promise<User> => {
    const response = await client.get('/v1/auth/profile')
    return response.data
  },

  logout: () => {
    localStorage.removeItem('token')
  },
}
