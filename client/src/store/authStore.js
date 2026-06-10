import { create } from 'zustand'
import api from '../api/axios'

const getLocal = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}

const useAuthStore = create((set, get) => ({
  user: getLocal('sl_user'),
  token: localStorage.getItem('sl_token') || null,
  isAuthenticated: !!localStorage.getItem('sl_token'),
  isLoading: false,
  error: null,

  _persist: (token, user) => {
    localStorage.setItem('sl_token', token)
    localStorage.setItem('sl_user', JSON.stringify(user))
    set({ user, token, isAuthenticated: true, isLoading: false, error: null })
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.post('/auth/login', { email, password })
      get()._persist(data.token, data.user)
      return { success: true }
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed. Please try again.'
      set({ isLoading: false, error: msg })
      return { success: false, message: msg }
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.post('/auth/register', { name, email, password })
      get()._persist(data.token, data.user)
      return { success: true }
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed. Please try again.'
      set({ isLoading: false, error: msg })
      return { success: false, message: msg }
    }
  },

  googleLogin: async (googlePayload) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.post('/auth/google', googlePayload || {
        googleId: 'demo_' + Date.now(),
        email: 'demo@sublytics.com',
        name: 'Demo User',
        avatarUrl: null,
      })
      get()._persist(data.token, data.user)
      return { success: true }
    } catch (err) {
      // Fallback demo login if backend not available
      const user = { id: 1, name: 'Demo User', email: 'demo@sublytics.com' }
      const token = 'demo_' + Date.now()
      get()._persist(token, user)
      return { success: true }
    }
  },

  logout: () => {
    localStorage.removeItem('sl_token')
    localStorage.removeItem('sl_user')
    set({ user: null, token: null, isAuthenticated: false, error: null })
  },

  fetchProfile: async () => {
    try {
      const { data } = await api.get('/auth/profile')
      set({ user: data.user })
      localStorage.setItem('sl_user', JSON.stringify(data.user))
    } catch {}
  },

  clearError: () => set({ error: null }),
}))

export default useAuthStore
