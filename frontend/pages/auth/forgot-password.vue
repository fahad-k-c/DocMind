<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <h1 class="brand-logo">DocMind</h1>
        <p class="tagline">Chat with your documents. Understand faster.</p>
        <h2>Reset Password</h2>
        <p class="instruction" v-if="!submitted">
          Enter your email address and we'll send you a link to reset your password.
        </p>
      </div>

      <div v-if="submitted" class="success-state">
        <div class="success-icon">✓</div>
        <h3>Check your email</h3>
        <p>If an account exists for {{ email }}, you will receive a password reset link shortly.</p>
        <NuxtLink to="/auth/login" class="btn-primary mt-4">Back to Login</NuxtLink>
      </div>

      <form v-else @submit.prevent="handleSubmit" class="auth-form">
        <div class="form-group">
          <label for="email">Email Address</label>
          <input 
            id="email"
            v-model="email"
            type="email"
            placeholder="you@example.com"
            :class="{ 'error-border': emailError }"
            required
          />
          <span v-if="emailError" class="error-text">{{ emailError }}</span>
        </div>

        <div v-if="error" class="alert alert-error">
          {{ error }}
        </div>

        <button 
          type="submit" 
          class="btn-primary" 
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="spinner"></span>
          <span v-else>Send Reset Link</span>
        </button>
      </form>

      <div v-if="!submitted" class="auth-footer">
        <p>Remember your password? <NuxtLink to="/auth/login">Sign in</NuxtLink></p>
      </div>
    </div>
  </div>
</template>

<script setup>
const email = ref('')
const emailError = ref('')
const isLoading = ref(false)
const submitted = ref(false)
const error = ref('')

const validate = () => {
  if (!email.value) {
    emailError.value = 'Email is required'
    return false
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    emailError.value = 'Invalid email format'
    return false
  }
  return true
}

const handleSubmit = async () => {
  if (!validate()) return
  
  isLoading.value = true
  error.value = ''
  
  try {
    const config = useRuntimeConfig()
    await $fetch(`${config.public.apiBase}/auth/forgot-password`, {
      method: 'POST',
      body: { email: email.value }
    })
    submitted.value = true
  } catch (err) {
    error.value = err.data?.error || 'Something went wrong. Please try again.'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* Base styles shared from login.vue */
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #F3F4F6;
  font-family: 'Inter', sans-serif;
  padding: 1rem;
}

.auth-card {
  background: white;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  width: 100%;
  max-width: 400px;
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.brand-logo {
  color: #2563EB;
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
}

.tagline {
  color: #6B7280;
  font-size: 0.875rem;
  margin-bottom: 1.5rem;
}

h2 {
  color: #1F2937;
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.instruction {
  color: #6B7280;
  font-size: 0.875rem;
  line-height: 1.5;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

input {
  padding: 0.75rem;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

input:focus {
  outline: none;
  border-color: #2563EB;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.error-border {
  border-color: #EF4444 !important;
}

.error-text {
  color: #EF4444;
  font-size: 0.75rem;
}

.btn-primary {
  background-color: #2563EB;
  color: white;
  padding: 0.75rem;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 2.75rem;
  text-decoration: none;
}

.btn-primary:hover {
  background-color: #1D4ED8;
}

.btn-primary:disabled {
  background-color: #93C5FD;
  cursor: not-allowed;
}

.success-state {
  text-align: center;
}

.success-icon {
  width: 3rem;
  height: 3rem;
  background-color: #D1FAE5;
  color: #059669;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  margin: 0 auto 1.5rem;
}

.success-state h3 {
  color: #1F2937;
  font-size: 1.25rem;
  margin-bottom: 0.75rem;
}

.success-state p {
  color: #6B7280;
  font-size: 0.875rem;
  margin-bottom: 1.5rem;
}

.mt-4 {
  margin-top: 1rem;
}

.auth-footer {
  margin-top: 2rem;
  text-align: center;
  font-size: 0.875rem;
  color: #4B5563;
}

.auth-footer a {
  color: #2563EB;
  text-decoration: none;
  font-weight: 600;
}

.spinner {
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
