import { create } from 'zustand'
import type { User, LoginRequest, RegisterRequest, AuthTokens } from '@/types'
import api from '@/lib/api'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  // Actions
  login: (credentials: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => void
  fetchUser: () => Promise<void>
  clearError: () => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('leadforge-access-token'),
  isLoading: false,
  error: null,

  login: async (credentials: LoginRequest) => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.post<AuthTokens>('/auth/login', credentials)
      const { access_token, refresh_token } = response.data

      localStorage.setItem('leadforge-access-token', access_token)
      localStorage.setItem('leadforge-refresh-token', refresh_token)

      // Fetch user profile after login
      const userResponse = await api.get<User>('/auth/me')
      set({
        user: userResponse.data,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Login failed'
      set({ error: message, isLoading: false })
      throw error
    }
  },

  register: async (data: RegisterRequest) => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.post<AuthTokens>('/auth/register', data)
      const { access_token, refresh_token } = response.data

      localStorage.setItem('leadforge-access-token', access_token)
      localStorage.setItem('leadforge-refresh-token', refresh_token)

      const userResponse = await api.get<User>('/auth/me')
      set({
        user: userResponse.data,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Registration failed'
      set({ error: message, isLoading: false })
      throw error
    }
  },

  logout: () => {
    localStorage.removeItem('leadforge-access-token')
    localStorage.removeItem('leadforge-refresh-token')
    set({ user: null, isAuthenticated: false, error: null })
  },

  fetchUser: async () => {
    const token = localStorage.getItem('leadforge-access-token')
    if (!token) {
      set({ isAuthenticated: false, user: null })
      return
    }

    set({ isLoading: true })
    try {
      const response = await api.get<User>('/auth/me')
      set({ user: response.data, isAuthenticated: true, isLoading: false })
    } catch {
      localStorage.removeItem('leadforge-access-token')
      localStorage.removeItem('leadforge-refresh-token')
      set({ user: null, isAuthenticated: false, isLoading: false })
    }
  },

  clearError: () => set({ error: null }),
  setUser: (user: User) => set({ user }),
}))
