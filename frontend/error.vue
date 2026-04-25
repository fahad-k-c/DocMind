<template>
  <div class="error-page">
    <div class="error-content">
      <div class="error-icon">
        <svg v-if="error.statusCode === 404" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        <svg v-else fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
      </div>
      
      <h1>{{ title }}</h1>
      <p>{{ message }}</p>
      
      <div class="error-actions">
        <button class="btn-primary" @click="handleError">
          Go to Dashboard
        </button>
        <button class="btn-secondary" @click="retry">
          Try Again
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  error: Object
})

const title = computed(() => {
  if (props.error.statusCode === 404) return 'Page Not Found'
  return 'Something Went Wrong'
})

const message = computed(() => {
  if (props.error.statusCode === 404) return "The document or page you're looking for doesn't exist."
  return props.error.message || "An unexpected error occurred. Our team has been notified."
})

const handleError = () => clearError({ redirect: '/dashboard' })
const retry = () => window.location.reload()
</script>

<style scoped>
.error-page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-bg);
  padding: 2rem;
}

.error-content {
  text-align: center;
  max-width: 450px;
}

.error-icon svg {
  width: 5rem;
  height: 5rem;
  color: var(--color-error);
  margin-bottom: 2rem;
  opacity: 0.8;
}

h1 {
  font-size: 2rem;
  font-weight: 800;
  color: var(--color-text);
  margin-bottom: 1rem;
}

p {
  color: var(--color-text-muted);
  font-size: 1.125rem;
  margin-bottom: 2.5rem;
  line-height: 1.6;
}

.error-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn-secondary {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text);
  padding: 0.625rem 1.25rem;
  border-radius: 6px;
  font-weight: 600;
}

.btn-secondary:hover {
  background: var(--color-surface-hover);
}
</style>
