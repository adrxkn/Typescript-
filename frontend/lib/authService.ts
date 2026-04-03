import api from './api'
import { AuthTokens } from '@/types'

export const authService = {
  async register(data: {
    email: string
    username: string
    password: string
  }): Promise<AuthTokens> {
    const response = await api.post<AuthTokens>('/auth/register', data)
    return response.data
  },

  async login(data: {
    email: string
    password: string
  }): Promise<AuthTokens> {
    const response = await api.post<AuthTokens>('/auth/login', data)
    return response.data
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout')
  },

  async refresh(): Promise<{ accessToken: string }> {
    const response = await api.post<{ accessToken: string }>('/auth/refresh')
    return response.data
  },
}