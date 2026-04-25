<template>
  <div class="layout-auth">
    <div class="auth-header">
      <NuxtLink to="/" class="logo">
        <span class="logo-icon">D</span>
        <span class="logo-text">DocMind</span>
      </NuxtLink>
    </div>
    <main class="auth-content">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.layout-auth {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg);
}

.auth-header {
  padding: 2rem;
  display: flex;
  justify-content: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
}

.logo-icon {
  background: var(--color-primary);
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 1.5rem;
}

.logo-text {
  font-weight: 800;
  font-size: 1.5rem;
  color: var(--color-text);
}

.auth-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
</style>
