<template>
  <div class="app-root">
    <NuxtLayout>
      <NuxtErrorBoundary @error="logError">
        <NuxtPage />
        <template #error="{ error, clearError }">
          <div class="error-boundary">
            <h2>Something went wrong</h2>
            <p>{{ error.message }}</p>
            <button class="btn-primary" @click="handleClearError(clearError)">
              Try Again
            </button>
          </div>
        </template>
      </NuxtErrorBoundary>
    </NuxtLayout>
    
    <!-- Global Toast Notifications -->
    <Toast />
    
    <!-- Global Confirmation Dialog -->
    <ConfirmDialog />
  </div>
</template>

<script setup>
import Toast from '~/components/ui/Toast.vue'
import ConfirmDialog from '~/components/ui/ConfirmDialog.vue'

const authStore = useAuthStore()
const colorMode = useColorMode()

// Initialize app
onMounted(() => {
  authStore.init()
})

const logError = (error) => {
  console.error('App Error:', error)
}

const handleClearError = async (clearError) => {
  await clearError()
  navigateTo('/dashboard')
}
</script>

<style>
@import '~/assets/css/theme.css';

/* Global Styles */
body {
  margin: 0;
  padding: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  overflow-x: hidden;
}

.app-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Error Boundary Styling */
.error-boundary {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
  height: 100vh;
}

.error-boundary h2 {
  font-size: 1.5rem;
  color: var(--color-error);
  margin-bottom: 1rem;
}

.error-boundary p {
  color: var(--color-text-muted);
  margin-bottom: 2rem;
}
</style>
