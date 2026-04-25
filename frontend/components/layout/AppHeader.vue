<template>
  <header class="app-header" :class="{ 'dark': isDark }">
    <div class="header-left">
      <NuxtLink to="/dashboard" class="logo">
        <span class="logo-icon">D</span>
        <span class="logo-text">DocMind</span>
      </NuxtLink>
      
      <div v-if="filename" class="file-info">
        <svg class="file-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <span class="filename">{{ filename }}</span>
      </div>
    </div>

    <div class="header-right">
      <button class="theme-toggle" @click="toggleTheme" :title="isDark ? 'Switch to Light' : 'Switch to Dark'">
        <svg v-if="isDark" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 3v1m0 16v1m9-9h1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" /></svg>
        <svg v-else fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
      </button>

      <div class="user-dropdown-wrapper" v-if="authStore.user">
        <button class="avatar-btn" @click="showDropdown = !showDropdown">
          <div class="avatar">{{ authStore.user.fullName.charAt(0) }}</div>
          <svg class="chevron" :class="{ 'open': showDropdown }" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" /></svg>
        </button>

        <div v-if="showDropdown" class="dropdown-menu" @click="showDropdown = false">
          <div class="user-details">
            <p class="name">{{ authStore.user.fullName }}</p>
            <p class="email">{{ authStore.user.email }}</p>
          </div>
          <div class="divider"></div>
          <NuxtLink to="/dashboard" class="menu-item">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            My PDFs
          </NuxtLink>
          <button @click="authStore.logout" class="menu-item logout">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Logout
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
const props = defineProps({
  filename: String
})

const authStore = useAuthStore()
const showDropdown = ref(false)
const isDark = ref(false)

const toggleTheme = () => {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}

onMounted(() => {
  const saved = localStorage.getItem('theme')
  if (saved === 'dark') {
    isDark.value = true
    document.documentElement.classList.add('dark')
  }
  
  window.addEventListener('click', (e) => {
    if (!e.target.closest('.user-dropdown-wrapper')) {
      showDropdown.value = false
    }
  })
})
</script>

<style scoped>
.app-header {
  height: 60px;
  background: white;
  border-bottom: 1px solid #E5E7EB;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  z-index: 50;
  transition: all 0.2s;
}

.app-header.dark {
  background: #1F2937;
  border-bottom-color: #374151;
  color: white;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
}

.logo-icon {
  background: #2563EB;
  color: white;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 1.25rem;
}

.logo-text {
  font-weight: 800;
  font-size: 1.25rem;
  color: #111827;
}

.dark .logo-text { color: white; }

.file-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.75rem;
  background: #F3F4F6;
  border-radius: 6px;
  max-width: 300px;
}

.dark .file-info { background: #374151; }

.file-icon { width: 1.25rem; height: 1.25rem; color: #6B7280; }
.filename { font-size: 0.875rem; font-weight: 500; color: #374151; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dark .filename { color: #D1D5DB; }

.theme-toggle {
  background: transparent;
  border: none;
  color: #6B7280;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
}

.theme-toggle:hover { background: #F3F4F6; }
.dark .theme-toggle:hover { background: #374151; }
.theme-toggle svg { width: 1.5rem; height: 1.5rem; }

.user-dropdown-wrapper { position: relative; }

.avatar-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: transparent;
  border: none;
  cursor: pointer;
}

.avatar {
  width: 32px;
  height: 32px;
  background: #DBEAFE;
  color: #1E40AF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.chevron { width: 1rem; height: 1rem; color: #9CA3AF; transition: transform 0.2s; }
.chevron.open { transform: rotate(180deg); }

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  width: 220px;
  background: white;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.dark .dropdown-menu { background: #1F2937; border-color: #374151; }

.user-details { padding: 0.75rem 1rem; }
.user-details .name { font-weight: 600; font-size: 0.875rem; color: #111827; margin: 0; }
.user-details .email { font-size: 0.75rem; color: #6B7280; margin: 0; }
.dark .user-details .name { color: white; }

.divider { height: 1px; background: #E5E7EB; }
.dark .divider { background: #374151; }

.menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  text-decoration: none;
  color: #374151;
  font-size: 0.875rem;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
}

.dark .menu-item { color: #D1D5DB; }
.menu-item:hover { background: #F9FAFB; }
.dark .menu-item:hover { background: #374151; }
.menu-item.logout { color: #EF4444; }
.menu-item svg { width: 1.25rem; height: 1.25rem; }
</style>
