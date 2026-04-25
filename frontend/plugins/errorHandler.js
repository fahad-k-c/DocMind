export default defineNuxtPlugin((nuxtApp) => {
  const { showToast } = useToast()

  const handleErrorMessage = (error) => {
    if (!error) return "An unexpected error occurred."
    
    // Handle status codes
    const status = error.status || error.statusCode || (error.response && error.response.status)
    
    if (status === 401) {
      navigateTo('/auth/login')
      return "Session expired. Please log in again."
    }
    if (status === 403) return "You don't have access to this resource."
    if (status === 413) return "File too large. Maximum size is 10MB."
    if (status === 429) return "Too many requests. Please wait a moment."
    if (status >= 500) return "Something went wrong on our end. Please try again."
    
    // Handle network errors
    if (error.message === 'Failed to fetch' || error.code === 'ECONNREFUSED') {
      return "Connection lost. Check your internet connection."
    }

    return error.data?.error || error.message || "An unexpected error occurred."
  }

  // Global Vue error handler
  nuxtApp.vueApp.config.errorHandler = (error, instance, info) => {
    const message = handleErrorMessage(error)
    showToast(message, 'error')
    
    if (process.env.NODE_ENV !== 'production') {
      console.error('Vue Error:', error, info)
    }
  }

  // Promise rejection handler
  if (process.client) {
    window.addEventListener('unhandledrejection', (event) => {
      const message = handleErrorMessage(event.reason)
      showToast(message, 'error')
      
      if (process.env.NODE_ENV !== 'production') {
        console.error('Promise Rejection:', event.reason)
      }
    })
  }
})
