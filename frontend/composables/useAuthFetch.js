export const useAuthFetch = (url, options = {}) => {
  const authStore = useAuthStore()
  const config = useRuntimeConfig()

  return $fetch(url, {
    baseURL: config.public.apiBase,
    ...options,
    async onResponse({ response }) {
      // Handle 401 Unauthorized
      if (response.status === 401) {
        try {
          await authStore.refreshToken()
          // If refresh succeeds, the caller should ideally retry
          // In a real app, you might want to wrap the whole call in a retry logic
        } catch (e) {
          authStore.clearAuth()
          navigateTo('/auth/login')
        }
      }
    },
    onRequest({ options }) {
      if (authStore.token) {
        options.headers = options.headers || {}
        options.headers.Authorization = `Bearer ${authStore.token}`
      }
    },
    onResponseError({ response }) {
      // Global error handling can be added here
      return Promise.reject(response._data)
    }
  })
}
