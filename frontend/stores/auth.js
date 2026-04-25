import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null,
    refreshTokenValue: null,
    isLoading: false,
    error: null,
    refreshTimeout: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    userName: (state) => state.user?.fullName || 'User'
  },

  actions: {
    async init() {
      if (import.meta.client) {
        this.token = localStorage.getItem('auth_token')
        this.refreshTokenValue = localStorage.getItem('auth_refresh_token')
        if (this.token) {
          await this.fetchMe()
          this.setupAutoRefresh()
        }
      }
    },

    async signup(email, password, fullName) {
      this.isLoading = true
      this.error = null
      try {
        const config = useRuntimeConfig()
        const data = await $fetch(`${config.public.apiBase}/auth/signup`, {
          method: 'POST',
          body: { email, password, fullName }
        })
        
        if (data.success) {
          this.setAuth(data.data)
          navigateTo('/dashboard')
        }
      } catch (err) {
        this.error = err.data?.error || 'Signup failed'
        throw err
      } finally {
        this.isLoading = false
      }
    },

    async login(email, password) {
      this.isLoading = true
      this.error = null
      try {
        const config = useRuntimeConfig()
        const data = await $fetch(`${config.public.apiBase}/auth/login`, {
          method: 'POST',
          body: { email, password }
        })

        if (data.success) {
          this.setAuth(data.data)
          navigateTo('/dashboard')
        }
      } catch (err) {
        this.error = err.data?.error || 'Login failed'
        throw err
      } finally {
        this.isLoading = false
      }
    },

    async logout() {
      try {
        const config = useRuntimeConfig()
        await $fetch(`${config.public.apiBase}/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${this.token}` }
        })
      } catch (err) {
        console.error('Logout error:', err)
      } finally {
        this.clearAuth()
        navigateTo('/auth/login')
      }
    },

    async refreshToken() {
      if (!this.refreshTokenValue) return
      
      try {
        const config = useRuntimeConfig()
        const data = await $fetch(`${config.public.apiBase}/auth/refresh`, {
          method: 'POST',
          body: { refreshToken: this.refreshTokenValue }
        })

        if (data.success) {
          this.setAuth({ ...data.data, user: this.user })
        }
      } catch (err) {
        this.clearAuth()
        navigateTo('/auth/login')
      }
    },

    async fetchMe() {
      try {
        const config = useRuntimeConfig()
        const data = await $fetch(`${config.public.apiBase}/auth/me`, {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        if (data.success) {
          this.user = data.data
        }
      } catch (err) {
        if (err.status === 401) {
          await this.refreshToken()
        }
      }
    },

    setAuth({ user, token, refreshToken }) {
      this.user = user
      this.token = token
      this.refreshTokenValue = refreshToken
      
      if (import.meta.client) {
        localStorage.setItem('auth_token', token)
        localStorage.setItem('auth_refresh_token', refreshToken)
      }
      
      this.setupAutoRefresh()
    },

    clearAuth() {
      this.user = null
      this.token = null
      this.refreshTokenValue = null
      if (this.refreshTimeout) clearTimeout(this.refreshTimeout)
      
      if (import.meta.client) {
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_refresh_token')
      }
    },

    setupAutoRefresh() {
      if (!this.token || !import.meta.client) return
      
      // Clear existing timeout
      if (this.refreshTimeout) clearTimeout(this.refreshTimeout)
      
      // Decode JWT to get expiry (rough estimation for refresh)
      try {
        const payload = JSON.parse(atob(this.token.split('.')[1]))
        const expiry = payload.exp * 1000
        const now = Date.now()
        const delay = expiry - now - 60000 // Refresh 1 minute before expiry
        
        if (delay > 0) {
          this.refreshTimeout = setTimeout(() => this.refreshToken(), delay)
        } else {
          this.refreshToken()
        }
      } catch (e) {
        console.error('Error setting up auto refresh:', e)
      }
    }
  }
})
