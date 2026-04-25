<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <h1 class="brand-logo">DocMind</h1>
        <p class="tagline">Chat with your documents. Understand faster.</p>
        <h2>Create your account</h2>
      </div>

      <form @submit.prevent="handleSignup" class="auth-form">
        <div class="form-group">
          <label for="fullName">Full Name</label>
          <input 
            id="fullName"
            v-model="fullName"
            type="text"
            placeholder="John Doe"
            :class="{ 'error-border': errors.fullName }"
            required
          />
          <span v-if="errors.fullName" class="error-text">{{ errors.fullName }}</span>
        </div>

        <div class="form-group">
          <label for="email">Email Address</label>
          <input 
            id="email"
            v-model="email"
            type="email"
            placeholder="you@example.com"
            :class="{ 'error-border': errors.email }"
            required
          />
          <span v-if="errors.email" class="error-text">{{ errors.email }}</span>
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input 
            id="password"
            v-model="password"
            type="password"
            placeholder="••••••••"
            :class="{ 'error-border': errors.password }"
            required
          />
          <div class="strength-meter">
            <div class="strength-bar" :class="passwordStrengthClass" :style="{ width: passwordStrengthWidth }"></div>
          </div>
          <span class="strength-label">Password strength: {{ passwordStrengthText }}</span>
          <span v-if="errors.password" class="error-text">{{ errors.password }}</span>
        </div>

        <div class="form-group">
          <label for="confirmPassword">Confirm Password</label>
          <input 
            id="confirmPassword"
            v-model="confirmPassword"
            type="password"
            placeholder="••••••••"
            :class="{ 'error-border': errors.confirmPassword }"
            required
          />
          <span v-if="errors.confirmPassword" class="error-text">{{ errors.confirmPassword }}</span>
        </div>

        <div class="form-options">
          <label class="checkbox-label">
            <input type="checkbox" v-model="termsAccepted" required />
            <span>I agree to the <a href="#" @click.prevent>Terms of Service</a></span>
          </label>
        </div>

        <div v-if="authStore.error" class="alert alert-error">
          {{ authStore.error }}
        </div>

        <button 
          type="submit" 
          class="btn-primary" 
          :disabled="authStore.isLoading || !termsAccepted"
        >
          <span v-if="authStore.isLoading" class="spinner"></span>
          <span v-else>Create Account</span>
        </button>
      </form>

      <div class="auth-footer">
        <p>Already have an account? <NuxtLink to="/auth/login">Sign in</NuxtLink></p>
      </div>
    </div>
  </div>
</template>

<script setup>
const authStore = useAuthStore()
const fullName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const termsAccepted = ref(false)
const errors = ref({
  fullName: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const passwordStrength = computed(() => {
  if (!password.value) return 0
  let strength = 0
  if (password.value.length >= 8) strength++
  if (/[A-Z]/.test(password.value)) strength++
  if (/[0-9]/.test(password.value)) strength++
  if (/[^A-Za-z0-9]/.test(password.value)) strength++
  return strength
})

const passwordStrengthText = computed(() => {
  const texts = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong']
  return texts[passwordStrength.value]
})

const passwordStrengthClass = computed(() => {
  if (passwordStrength.value <= 1) return 'bg-red'
  if (passwordStrength.value === 2) return 'bg-amber'
  return 'bg-green'
})

const passwordStrengthWidth = computed(() => {
  return `${(passwordStrength.value / 4) * 100}%`
})

const validate = () => {
  let isValid = true
  errors.value = { fullName: '', email: '', password: '', confirmPassword: '' }

  if (!fullName.value) {
    errors.value.fullName = 'Full name is required'
    isValid = false
  }

  if (!email.value) {
    errors.value.email = 'Email is required'
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    errors.value.email = 'Invalid email format'
    isValid = false
  }

  if (password.value.length < 8) {
    errors.value.password = 'Password must be at least 8 characters'
    isValid = false
  }

  if (password.value !== confirmPassword.value) {
    errors.value.confirmPassword = 'Passwords do not match'
    isValid = false
  }

  return isValid
}

const handleSignup = async () => {
  if (!validate()) return
  
  try {
    await authStore.signup(email.value, password.value, fullName.value)
  } catch (err) {
    // Error handled by store
  }
}
</script>

<style scoped>
/* Reuse base styles from login.vue - In a real app these would be global or shared */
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

.strength-meter {
  height: 4px;
  background-color: #E5E7EB;
  border-radius: 2px;
  margin-top: 0.25rem;
  overflow: hidden;
}

.strength-bar {
  height: 100%;
  transition: width 0.3s ease, background-color 0.3s ease;
}

.strength-label {
  font-size: 0.75rem;
  color: #6B7280;
}

.bg-red { background-color: #EF4444; }
.bg-amber { background-color: #F59E0B; }
.bg-green { background-color: #10B981; }

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  color: #4B5563;
  font-size: 0.875rem;
}

.checkbox-label a {
  color: #2563EB;
  text-decoration: none;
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
}

.btn-primary:hover {
  background-color: #1D4ED8;
}

.btn-primary:disabled {
  background-color: #93C5FD;
  cursor: not-allowed;
}

.alert-error {
  padding: 0.75rem;
  background-color: #FEE2E2;
  color: #B91C1C;
  border-radius: 6px;
  font-size: 0.875rem;
  border: 1px solid #FCA5A5;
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
