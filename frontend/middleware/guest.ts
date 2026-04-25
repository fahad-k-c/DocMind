export default defineNuxtRouteMiddleware((to, from) => {
  const authStore = useAuthStore()

  // If user is logged in, redirect away from auth pages
  if (authStore.isAuthenticated) {
    return navigateTo('/dashboard')
  }
})
